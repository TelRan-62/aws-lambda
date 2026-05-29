
# AWS Lambda: Complete Introduction for JavaScript Developers

## 📘 What is AWS Lambda?

AWS Lambda is a serverless compute service that lets you run code without provisioning or managing servers. You write a function, upload it to Lambda, and it runs in response to triggers (events), such as HTTP requests, file uploads, or scheduled timers.

You pay only for the time your code is executing — measured in milliseconds.

---

## 🔑 Key Concepts and Terminology

| Term                | Description                                                                 |
|---------------------|-----------------------------------------------------------------------------|
| **Lambda function** | A single deployed unit of code in AWS Lambda                                |
| **Trigger**         | The event source that invokes your function (e.g. HTTP request, S3 upload)  |
| **Event**           | JSON object passed to your function as input                                |
| **Context**         | AWS-provided metadata (timeout, function name, etc.)                        |
| **Runtime**         | Execution environment, such as Node.js 22.x                                 |
| **Integration**     | How Lambda connects to other AWS services like API Gateway, S3, etc.        |
| **Serverless**      | You write functions — AWS handles the infrastructure                        |

---

## ✅ When to Use Lambda

- Create lightweight APIs
- React to S3 uploads
- Process data from SQS/SNS
- Scheduled (cron) jobs
- Backend for bots, webhooks, etc.

---

## ⚠️ When Not to Use Lambda

- When you need long-running or persistent servers
- For apps requiring >15 minutes execution
- When you need consistent access to a writable file system

---

## 📄 Lambda Function Anatomy (Node.js 22, ESM `.mjs`)

### Example (`index.mjs`):

```javascript

export async function handler(event, context) {
  console.log("Event:", event);
  console.log("Context:", context);

  const queryName = event.queryStringParameters?.name;
  const pathName = event.pathParameters?.name;

  let bodyName;
  try {
    const body = event.body ? JSON.parse(event.body) : {};
    bodyName = body.name;
  } catch (e) {
    console.error("Invalid JSON body");
  }

  const result = {
    source: [],
    received: {},
    lambdaInfo: {
      requestId: context.awsRequestId,
      functionName: context.functionName,
      invokedAt: new Date().toISOString(),
    },
  };

  if (queryName) {
    result.source.push("queryStringParameters");
    result.received.name = queryName;
  } else if (pathName) {
    result.source.push("pathParameters");
    result.received.name = pathName;
  } else if (bodyName) {
    result.source.push("body");
    result.received.name = bodyName;
  } else {
    result.received.name = "Guest";
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(result),
  };
}
```

---

## 🌐 API Gateway: Routes + Lambda

You can create one Lambda function that handles multiple routes:

| Method | Route             | Example call                          |
|--------|-------------------|---------------------------------------|
| GET    | `/greet`          | `/greet?name=Anna`                    |
| GET    | `/greet/{name}`   | `/greet/Anna`                         |
| POST   | `/greet`          | JSON body `{ "name": "Anna" }`        |

You distinguish the source using `event` fields.

---

## 🧭 Step-by-Step: Create and Deploy Lambda with HTTP API Gateway

### ✅ Step 1: Log in to AWS Console
Go to [https://console.aws.amazon.com](https://console.aws.amazon.com) and log in.

### ✅ Step 2: Go to "Lambda" Service
Search for "Lambda" → Click "Create function".

### ✅ Step 3: Configure the function
- Name: `helloLambda`
- Runtime: `Node.js 22.x`
- Handler: `index.handler`
- Add file `index.mjs` and `package.json` with `"type": "module"`

### ✅ Step 4: Write Code
Use the `.mjs` example above and click "Deploy".

### ✅ Step 5: Test the Function
- Click "Test" → Create test event
- Example body:

```json
{
  "queryStringParameters": { "name": "Anna" }
}
```

Click "Test" again to see the output.

---

## 🛠 Add HTTP Trigger (API Gateway HTTP API)

1. In the Lambda page → Add Trigger → Choose **API Gateway**
2. Select:
   - API type: HTTP API
   - Security: Open
3. Click Add → Note the Invoke URL

---

## 🧱 Multiple Routes to One Lambda

1. Go to **API Gateway** → Create **HTTP API**
2. Integration: select your Lambda function
3. Add routes:

| Method | Path             |
|--------|------------------|
| GET    | /greet           |
| GET    | /greet/{name}    |
| POST   | /greet           |

4. Click **Next**

### 🔶 Create a Stage

- In the "Deployments" section:
  - Click **Create a stage**
  - Name it: `prod` or `dev`
  - Click **Create**
- Then select this stage and click **Deploy**

You will get a full URL like:

```
https://your-api-id.execute-api.region.amazonaws.com/prod/greet
```

---


## 📚 aws-sdk Overview

**`aws-sdk`** is the official AWS library that allows your function to communicate with AWS services like S3, DynamoDB, Secrets Manager, etc.

- **`aws-sdk v2`** is **preinstalled** in all Lambda runtimes (Node.js 14.x – 22.x) and available via:
  ```javascript
  const AWS = require("aws-sdk");
  ```

- **`aws-sdk v3`** is **not included by default** in Lambda. To use it:
  - Install it locally (`npm install @aws-sdk/client-s3`) and upload via zip
  - **or** include it via a **Lambda Layer**

- `aws-sdk v3` uses modular `import` syntax and works well with `.mjs` / Node.js 18+

### Example (`v3`, not preinstalled):

```javascript
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client();

await s3.send(new PutObjectCommand({
  Bucket: "my-bucket",
  Key: "test.txt",
  Body: "Hello!"
}));
```


## 📦 Using npm packages in Lambda (.mjs)

You cannot install `npm install` via Lambda Console. But you **can use Lambda Layers**.

### How to:
1. Locally:
```bash
mkdir layer/nodejs
cd layer/nodejs
npm init -y
npm install lodash
zip -r lodash-layer.zip nodejs
```

2. In AWS Console:
   - Go to Lambda → Layers → Create Layer
   - Upload `lodash-layer.zip`, select runtime

3. In your Lambda:
   - Add Layer in Configuration
   - Use:

```javascript
import _ from "lodash";
```

---

## 🧠 Summary

- Lambda lets you run code without managing servers
- Can handle multiple HTTP routes with one function
- Use `.mjs` and `import` with `type: "module"` in `package.json`
- Use `aws-sdk` to work with AWS services
- Use Layers to include external libraries
- Create a **Stage** when deploying your API to get a live URL

---

> Updated for Node.js 22.x and ESM module usage in AWS Lambda.
