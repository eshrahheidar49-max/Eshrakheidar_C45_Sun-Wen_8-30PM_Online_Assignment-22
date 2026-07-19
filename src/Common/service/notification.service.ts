//import admin, { messaging } from "firebase-admin"
import * as admin from "firebase-admin";
import { readFileSync } from "node:fs";
import { resolve } from "node:path"
class NotificationService {
    private readonly client: admin.app.App;
    constructor() {
        const serviceAccount = JSON.parse(
            readFileSync(
                resolve(
                    process.cwd(),
                    "src",
                    "config",
                    "socail-app-abed0-firebase-adminsdk-fbsvc-e9786ae58f.json"
                ),
                "utf-8"
            )
        );
        this.client = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    }

   async sendNotifications({
    tokens,
    data
}: {
    tokens: string[],
    data: { title: string, body: string }
}) {
    // بتلف على كل توكن وتبعتله لوحده بشكل متوازي
    await Promise.all(
        tokens.map((token) => this.sendSingleNotification({ token, data }))
    );
}

private async sendSingleNotification({
    token,
    data
}: {
    token: string,
    data: { title: string, body: string }
}) {
    // هنا فعليًا بتستخدمي Firebase Admin SDK وتبعتي لتوكن واحد بس
    return admin.messaging().send({
        token,
        notification: {
            title: data.title,
            body: data.body
        }
    });
}

}
export default new NotificationService()