import {SendEmailCommand, SESClient} from "@aws-sdk/client-ses";

const ses = new SESClient({region: "us-east-1"});

export const handler = async (event) => {
    try {
        const body = JSON.parse(event.body);
        const {firstName, lastName, planet, message} = body;
        const params = {
            Destination: {
                ToAddresses: ["edwardlfish+59@gmail.com"]
            },
            Message: {
                Body: {
                    Text: {
                        Data: `Message: ${message}`
                    }
                },
                Subject: {
                    Data: `From ${firstName} ${lastName}, Planet: ${planet}`
                }
            },
            Source: 'edwardlfish@gmail.com'
        }
        const command = new SendEmailCommand(params);
        await ses.send(command);
        return {
            statusCode: 200,
            body: JSON.stringify({
                success: true,
                message: "Email sent successfully"
            })
        };
    } catch (e) {
        console.log("Error sending email.",e);
        return {
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                message: "Error sending email."
            })
        };
    }
};
