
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
