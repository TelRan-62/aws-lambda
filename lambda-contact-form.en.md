# 📬 AWS Lambda: Contact Form with Email Sending via AWS SES

In this guide, we’ll create an AWS Lambda function using JavaScript (Node.js) that handles a contact form and sends an email via AWS Simple Email Service (SES). We'll also set up API Gateway as an HTTP trigger, use AWS SDK v3 via a Lambda Layer, and configure IAM access to SES.

---

## 🧩 What Our Lambda Does

- Accepts a POST request with fields `name`, `email`, and `message`
- Composes the message content
- Sends the email using AWS SES
- Returns a response to the client

---

## 📁 Project Structure

```
lambda-contact/
├── index.mjs
├── package.json
```

---

## 📄 index.mjs

```js
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";

const ses = new SESClient({ region: "us-east-1" });

export async function handler(event) {
  try {
    const body = JSON.parse(event.body);
    const { name, email, message } = body;

    const params = {
      Destination: {
        ToAddresses: ["your-recipient@example.com"] // recipient
      },
      Message: {
        Body: {
          Text: {
            Data: `Message from ${name} (${email}):\n\n${message}`
          }
        },
        Subject: { Data: "New message from contact form" }
      },
      Source: "your-verified-sender@example.com" // must be verified in SES
    };

    await ses.send(new SendEmailCommand(params));

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, message: "Email sent." })
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ success: false, message: "Failed to send email." })
    };
  }
}
```

---

## 📦 package.json

```json
{
  "type": "module"
}
```

> We're using `.mjs` and `import`, so the format is ESM. No dependencies are declared here because `@aws-sdk/client-ses` is provided via a Layer.

---

## 🧰 Step 1: Create Lambda Function

1. Go to AWS Console → **Lambda**
2. Click **Create Function**
3. Choose:
   - *Author from scratch*
   - Name: `contactFormHandler`
   - Runtime: `Node.js 22.x`
   - Architecture: `x86_64`
4. Create the function

---

## 📤 Step 2: Upload the Code

1. Package the files:
   ```bash
   zip function.zip index.mjs package.json
   ```
2. Go to Lambda → **Code** tab
3. Click **Upload from → .zip file**
4. Upload `function.zip`
5. Make sure handler is: `index.handler`
6. Click **Deploy**

---

## 🌐 Step 3: Configure API Gateway

1. In Lambda → **Configuration → Triggers**
2. Click **Add Trigger**
3. Select **API Gateway**
4. Type: **HTTP API**
5. Security: Open
6. Click **Add**
7. Copy the **Invoke URL**

---

## 🔐 Step 4: Configure IAM Access to SES

1. Go to IAM → Roles
2. Find the role attached to your function
3. Click **Attach policies**
4. Create a custom policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": [
      "ses:SendEmail",
      "ses:SendRawEmail"
    ],
    "Resource": "*"
  }]
}
```

5. Attach the policy to your function's role

---

## 📥 Step 5: Create and Attach Layer with AWS SDK v3 (SES)

1. Create the Layer locally:
   ```bash
   mkdir -p layer/nodejs
   cd layer/nodejs
   npm init -y
   npm install @aws-sdk/client-ses
   cd ../..
   zip -r aws-sdk-v3-ses-layer.zip layer
   ```

2. In AWS Console:
   - Go to **Lambda → Layers → Create Layer**
   - Name: `aws-sdk-v3-ses`
   - Upload `aws-sdk-v3-ses-layer.zip`
   - Runtime: select `Node.js 22.x`
   - Click **Create**

3. In Lambda → **Configuration → Layers**:
   - Click **Add a layer**
   - Choose `Custom Layer` → select the layer
   - Click **Add**

---

## 📧 Step 6: Verify Email in AWS SES

1. Go to **SES → Verified identities**
2. Click **Create Identity**
3. Choose **Email address**
4. Enter `your-verified-sender@example.com`
5. Confirm the email via the link

> ⚠️ If you're in Sandbox mode, recipients must also be verified.

---

## 🧪 Testing

Sample request:

```bash
curl -X POST https://your-api-id.execute-api.region.amazonaws.com   -H "Content-Type: application/json"   -d '{
    "name": "John",
    "email": "john@example.com",
    "message": "Hello! I'd like to contact you."
  }'
```

---

## 🧠 Summary

- Using ESM modules and `.mjs`
- AWS SDK v3 is included via Layer
- Email sending is handled securely with SES
- Lambda is triggered via HTTP API Gateway

> Make sure the sender email is verified and IAM permissions are in place.