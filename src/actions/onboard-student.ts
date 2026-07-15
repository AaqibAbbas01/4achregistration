"use server";

import { prisma } from "@/lib/db";
import { resend } from "@/lib/resend";
import { generateReceiptId } from "@/lib/utils";
import { INSTITUTE } from "@/lib/constants";
import type { OnboardingData } from "@/lib/validations";
import { ReceiptEmail } from "@/components/email/ReceiptEmail";
import { renderToBuffer } from "@react-pdf/renderer";
import { ReceiptDocument } from "@/components/receipt/ReceiptDocument";
import { revalidatePath } from "next/cache";
import React from "react";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { readFile } from "fs/promises";
import path from "path";

const EMAIL_LOGO_CONTENT_ID = "4achievers-logo";

type EmailAttachment = {
  filename: string;
  content: Buffer;
  contentId?: string;
};

async function buildEmailAttachments(
  pdfBuffer: Buffer | null,
  receiptId: string
) {
  const attachments: EmailAttachment[] = [];
  let logoSrc =
    "https://4achievers.com/2026_images/images/4achievers_logo.webp";

  try {
    const logoBuffer = await readFile(
      path.join(process.cwd(), "public", "4achievers-logo.png")
    );
    attachments.push({
      filename: "4achievers-logo.png",
      content: logoBuffer,
      contentId: EMAIL_LOGO_CONTENT_ID,
    });
    logoSrc = `cid:${EMAIL_LOGO_CONTENT_ID}`;
  } catch (error) {
    console.error("Email logo attachment error:", error);
  }

  if (pdfBuffer) {
    attachments.push({
      filename: `Receipt-${receiptId}.pdf`,
      content: pdfBuffer,
    });
  }

  return { attachments, logoSrc };
}

export async function onboardStudent(data: OnboardingData): Promise<{
  success: boolean;
  receiptId?: string;
  error?: string;
  emailError?: string;
}> {
  try {
    const receiptId = generateReceiptId();

    // Upsert student (if email already exists, update)
    const student = await prisma.student.upsert({
      where: { email: data.email },
      update: {
        name: data.name,
        phone: data.phone,
        address: data.address || null,
      },
      create: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address || null,
      },
    });

    // Create receipt
    const receipt = await prisma.receipt.create({
      data: {
        id: receiptId,
        studentId: student.id,
        course: data.course,
        counsellorName: data.counsellorName,
        branchName: data.branchName,
        location: data.location,
        batchDate: data.batchDate,
        mode: data.mode,
        totalFee: Number(data.totalFee),
        amountPaid: Number(data.amountPaid),
        balanceDue: Number(data.balanceDue),
        paymentMode: data.paymentMode,
        transactionId: data.transactionId || null,
        notes: data.notes || null,
        emailSent: false,
      },
      include: { student: true },
    });

    // Generate PDF buffer
    let pdfBuffer: Buffer | null = null;
    try {
      const pdfDoc = React.createElement(ReceiptDocument, {
        receipt: {
          ...receipt,
          student: receipt.student,
        },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uint8Array = await renderToBuffer(pdfDoc as any);
      pdfBuffer = Buffer.from(uint8Array);
    } catch (pdfError) {
      console.error("PDF generation error:", pdfError);
    }

    // Send email via Resend
    let emailSent = false;
    let emailError: string | undefined;
    try {
      const { attachments, logoSrc } = await buildEmailAttachments(
        pdfBuffer,
        receiptId
      );
      const { render } = await import("@react-email/render");
      const emailHtml = await render(
        React.createElement(ReceiptEmail, {
          receipt: {
            ...receipt,
            student: receipt.student,
          },
          logoSrc,
        })
      );

      const fromEmail = process.env.RESEND_FROM_EMAIL || INSTITUTE.receiptsEmail;

      const sendResult = await resend.emails.send({
        from: `4Achievers <${fromEmail}>`,
        to: [data.email],
        subject: `Fee Receipt ${receiptId} - 4Achievers`,
        html: emailHtml,
        attachments,
      });

      // Resend returns error in the response object (doesn't throw)
      if (sendResult.error) {
        emailError = `${sendResult.error.name}: ${sendResult.error.message}`;
        console.error("Resend API error:", sendResult.error);
      } else {
        emailSent = true;
        console.log("Email sent successfully, id:", sendResult.data?.id);
      }
    } catch (err) {
      emailError = err instanceof Error ? err.message : "Email sending failed";
      console.error("Email send exception:", err);
    }

    // Update email sent status
    if (emailSent) {
      await prisma.receipt.update({
        where: { id: receiptId },
        data: { emailSent: true },
      });
    }

    // Always return success with receiptId (receipt was created)
    // but surface any email error so the UI can show it
    return { success: true, receiptId, emailError };
  } catch (error: unknown) {
    console.error("Onboarding error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to onboard student",
    };
  }
}

export async function resendReceiptEmail(receiptId: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const receipt = await prisma.receipt.findUnique({
      where: { id: receiptId },
      include: { student: true },
    });

    if (!receipt) {
      return { success: false, error: "Receipt not found" };
    }

    // Generate PDF buffer
    let pdfBuffer: Buffer | null = null;
    try {
      const pdfDoc = React.createElement(ReceiptDocument, {
        receipt: {
          ...receipt,
          student: receipt.student,
        },
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uint8Array = await renderToBuffer(pdfDoc as any);
      pdfBuffer = Buffer.from(uint8Array);
    } catch (pdfError) {
      console.error("PDF generation error:", pdfError);
    }

    const { attachments, logoSrc } = await buildEmailAttachments(
      pdfBuffer,
      receiptId
    );
    const { render } = await import("@react-email/render");
    const emailHtml = await render(
      React.createElement(ReceiptEmail, {
        receipt: {
          ...receipt,
          student: receipt.student,
        },
        logoSrc,
      })
    );

    const fromEmail = process.env.RESEND_FROM_EMAIL || INSTITUTE.receiptsEmail;

    const sendResult = await resend.emails.send({
      from: `4Achievers <${fromEmail}>`,
      to: [receipt.student.email],
      subject: `Fee Receipt ${receiptId} - 4Achievers`,
      html: emailHtml,
      attachments,
    });

    if (sendResult.error) {
      console.error("Resend API error:", sendResult.error);
      return {
        success: false,
        error: `${sendResult.error.name}: ${sendResult.error.message}`,
      };
    }

    await prisma.receipt.update({
      where: { id: receiptId },
      data: { emailSent: true },
    });

    return { success: true };
  } catch (error: unknown) {
    console.error("Resend email error:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to send email" };
  }
}

export interface UpdateReceiptData {
  course: string;
  counsellorName: string;
  branchName: string;
  location: string;
  batchDate: string;
  mode: string;
  totalFee: number;
  amountPaid: number;
  balanceDue: number;
  paymentMode: string;
  transactionId?: string;
  notes?: string;
  // student fields
  name: string;
  phone: string;
  address?: string;
}

export async function updateReceipt(
  receiptId: string,
  data: UpdateReceiptData
): Promise<{ success: boolean; error?: string }> {
  if (!isAdminAuthenticated()) {
    return { success: false, error: "Admin login required" };
  }

  try {
    const receipt = await prisma.receipt.findUnique({
      where: { id: receiptId },
      include: { student: true },
    });
    if (!receipt) return { success: false, error: "Receipt not found" };

    await prisma.$transaction([
      prisma.student.update({
        where: { id: receipt.studentId },
        data: {
          name: data.name,
          phone: data.phone,
          address: data.address || null,
        },
      }),
      prisma.receipt.update({
        where: { id: receiptId },
        data: {
          course: data.course,
          counsellorName: data.counsellorName,
          branchName: data.branchName,
          location: data.location,
          batchDate: data.batchDate,
          mode: data.mode,
          totalFee: Number(data.totalFee),
          amountPaid: Number(data.amountPaid),
          balanceDue: Number(data.balanceDue),
          paymentMode: data.paymentMode,
          transactionId: data.transactionId || null,
          notes: data.notes || null,
        },
      }),
    ]);

    revalidatePath("/admin");
    revalidatePath(`/receipt/${receiptId}`);
    return { success: true };
  } catch (error: unknown) {
    console.error("Update receipt error:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to update receipt" };
  }
}

export async function deleteReceipt(
  receiptId: string
): Promise<{ success: boolean; error?: string }> {
  if (!isAdminAuthenticated()) {
    return { success: false, error: "Admin login required" };
  }

  try {
    const receipt = await prisma.receipt.findUnique({
      where: { id: receiptId },
      include: { student: { include: { receipts: true } } },
    });
    if (!receipt) return { success: false, error: "Receipt not found" };

    await prisma.receipt.delete({ where: { id: receiptId } });

    // Delete student too if they have no other receipts
    if (receipt.student.receipts.length === 1) {
      await prisma.student.delete({ where: { id: receipt.studentId } });
    }

    revalidatePath("/admin");
    return { success: true };
  } catch (error: unknown) {
    console.error("Delete receipt error:", error);
    return { success: false, error: error instanceof Error ? error.message : "Failed to delete receipt" };
  }
}
