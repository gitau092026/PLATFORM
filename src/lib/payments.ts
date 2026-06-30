import { createServerFn } from "@tanstack/react-start";
import { Resend } from "resend";
import { z } from "zod";

const resend = new Resend(process.env.RESEND_API_KEY || "");
const intasendSecretKey = process.env.INTASEND_SECRET_KEY || "";

export const verifyAndSendEbook = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    return z.object({
      checkoutId: z.string(),
      email: z.string().email(),
      pdfUrl: z.string(),
    }).parse(data);
  })
  .handler(async ({ data }) => {
    if (!intasendSecretKey) {
      throw new Error("Server configuration error: Missing IntaSend Secret Key");
    }
    if (!process.env.RESEND_API_KEY) {
       throw new Error("Server configuration error: Missing Resend API Key");
    }

    const isLive = process.env.VITE_INTASEND_LIVE === "true";
    const baseUrl = isLive ? "https://payment.intasend.com" : "https://sandbox.intasend.com";
    
    try {
      // 1. Verify payment status with IntaSend API
      const response = await fetch(`${baseUrl}/api/v1/checkout/${data.checkoutId}/`, {
        headers: {
          "Authorization": `Bearer ${intasendSecretKey}`,
          "Content-Type": "application/json"
        }
      });
      
      if (!response.ok) {
        throw new Error("Failed to communicate with IntaSend API");
      }

      const paymentData = await response.json();
      
      // IntaSend state can be COMPLETED, PROCESSING, FAILED, etc.
      if (paymentData.state !== "COMPLETED") {
         throw new Error(`Payment is not complete. Current state: ${paymentData.state}`);
      }
      
      // 2. Send the eBook via Email using Resend
      await resend.emails.send({
        from: "Digital Product Profit System <noreply@resend.dev>", // Replace with verified domain in production
        to: data.email,
        subject: "Here is your eBook: Digital Product Profit System",
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Thank you for your purchase!</h2>
            <p>Your payment was successful. Click the button below to download your copy of the Digital Product Profit System.</p>
            <br/>
            <a href="${data.pdfUrl}" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Download eBook
            </a>
            <br/><br/>
            <p>If the button doesn't work, copy and paste this link into your browser:<br/>
            <a href="${data.pdfUrl}">${data.pdfUrl}</a>
            </p>
            <p>Enjoy reading!</p>
          </div>
        `
      });

      return { success: true, message: "Email sent successfully" };
    } catch (err: any) {
      console.error("Verification Error:", err);
      throw new Error(err.message || "Failed to verify payment or send email");
    }
  });
