import Dm20151123, * as $Dm20151123 from '@alicloud/dm20151123';
import OpenApi, * as $OpenApi from '@alicloud/openapi-client';
import Util, * as $Util from '@alicloud/tea-util';
import Credential, { Config } from '@alicloud/credentials';
import { env } from 'cloudflare:workers';

async function createClient(): Promise<Dm20151123> {
	const credentialsConfig = new Config({
		type: 'access_key',
		accessKeyId: await env.aliyun_ak_msg_key.get(),
		accessKeySecret: await env.aliyun_ak_msg_secret.get(),
	});
	let credential = new Credential(credentialsConfig);
	let config = new $OpenApi.Config({
		credential: credential,
	});
	config.endpoint = `dm.aliyuncs.com`;
	return new Dm20151123(config);
}

interface Email {
	from: string;
	to: string;
	subject: string;
	body: string;
}

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const token = request.headers.get('X-Verify-Token');
		if (token === null || token !== (await env.msg_verify_token.get())) {
			return new Response('', { status: 403 });
		}
		const email = await request.json<Email>();
		let client = await createClient();
		let singleSendMailRequest = new $Dm20151123.SingleSendMailRequest({
			addressType: 1,
			replyToAddress: false,
			accountName: email.from,
			toAddress: email.to,
			subject: email.subject,
			textBody: email.body,
		});
		let runtime = new $Util.RuntimeOptions({});
		try {
			await client.singleSendMailWithOptions(singleSendMailRequest, runtime);
			return new Response('success', { status: 200 });
		} catch (error: any) {
			const errorMessage = error.message || 'Unknown error';
			const recommendInfo = error.data?.['Recommend'] || 'No recommendation available';
			console.error('Aliyun API Error:', {
				message: errorMessage,
				recommend: recommendInfo,
				stack: error.stack,
			});
			return new Response(
				JSON.stringify({
					success: false,
					error: errorMessage,
					recommend: recommendInfo,
				}),
				{
					status: 500,
					headers: { 'content-type': 'application/json' },
				},
			);
		}
	},
} satisfies ExportedHandler<Env>;
