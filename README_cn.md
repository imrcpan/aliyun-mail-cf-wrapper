
# 使用 Cloudflare Workers 封装阿里云邮件推送

[中文](./README_cn.md) | [English](./README.md)

这是一个基于 Cloudflare Workers 的阿里云邮件推送（DirectMail）封装器，它允许你通过简单的 HTTP POST 请求轻松发送邮件。

## 为什么

常规的阿里云邮件推送服务需要使用 SMTP 接口，或者使用复杂的 SDK 完成 HTTP API 发送，这在很多场景（例如轻量级bash）非常不方便。本项目可以帮助你使用一种更简单的方式完成邮件发送，仅仅需要一个非常简单的 HTTP POST，这在任何场景都很方便。

## 发送邮件

使用本项目，你几乎可以在任何场景轻松完成发信：

使用 Python:

```python
import requests

requests.post(
    "https://你的Cloudflare部署链接",
    json={
        "from": "阿里云发信邮箱",
        "to": "目标邮箱",
        "subject": "邮件标题",
        "body": "你好，Cloudflare！",
    },
    headers={"X-Verify-Token": "你的验证token"},
)
```

使用 Bash:

```sh
curl -X POST https://你的Cloudflare部署链接 \
-H "Content-Type: application/json" \
-H "X-Verify-Token: 你的验证token" \
-d '{"from":"阿里云发信邮箱","to":"目标邮箱","subject":"邮件标题","body":"你好，Cloudflare！"}'
```

总之，这非常简单。

## 部署到 Cloudflare

### 1. 准备阿里云 Access Key

1. RAM访问控制 => 用户 => 创建或选择用户
2. 点击权限管理，添加权限 `AliyunDirectMailFullAccess`
3. 点击 Access Key，点击创建 Access Key，记住你的 Key 和 Secret

### 2. 配置 Cloudflare Secrets Store

首先准备一个 Auth Token，用于包装后的 api 的权限验证，推荐使用随机数生成器生成不少于25位的随机字符。

然后前往 Cloudflare 的 Secrets Store 页面。

这里需要配置三个 secret:

1. aliyun_ak_msg_key: 你刚才的 Access Key
2. aliyun_ak_msg_secret: 你刚才的 Access Secret
3. msg_verify_token：你刚才准备的 Auth Token

### 3. 拉取仓库并配置 `wrangler.jsonc`

```sh
git clone https://github.com/imrcpan/aliyun-mail-cf-wrapper.git
cd aliyun-mail-cf-wrapper
```

然后将 `wrangler-example.jsonc` 复制到 `wrangler.jsonc`:

```sh
cp wrangler-example.jsonc wrangler.jsonc
```

编辑 `wrangler.jsonc`，你会在里面找到这段配置:

```jsonc
"secrets_store_secrets": [
    {
        "binding": "aliyun_ak_msg_user",
        "store_id": "YOUR_STORE_ID_HERE",
        "secret_name": "aliyun_ak_msg_user"
    },
    {
        "binding": "aliyun_ak_msg_key",
        "store_id": "YOUR_STORE_ID_HERE",
        "secret_name": "aliyun_ak_msg_key"
    },
    {
        "binding": "aliyun_ak_msg_secret",
        "store_id": "YOUR_STORE_ID_HERE",
        "secret_name": "aliyun_ak_msg_secret"
    },
    {
        "binding": "msg_verify_token",
        "store_id": "YOUR_STORE_ID_HERE",
        "secret_name": "msg_verify_token"
    }
]
```

修改其中的 `"store_id": "YOUR_STORE_ID_HERE",`，将值修改为你自己的 Cloudflare store_id，可以前往 Cloudflare Secrets Store 页面复制。

### 4. 部署到 Cloudflare Worker

接下来就到我们最后一步了，创建一个 Worker，绑定我们刚才的三个 secret，变量名称和 secret 名称写相同的内容：

1. 变量名称 aliyun_ak_msg_key，机密名称 aliyun_ak_msg_key
2. 变量名称 aliyun_ak_msg_secret，机密名称 aliyun_ak_msg_secret
3. 变量名称 msg_verify_token，机密名称 msg_verify_token

然后进入 src 目录，使用 Cloudflare CLI 工具执行部署：

```sh
npx wrangler deploy
```

如果你尚未安装，可以阅读 [Cloudflare 官方文档](https://developers.cloudflare.com/workers/wrangler/install-and-update/) ，使用以下命令安装：

```sh
pnpm add -D wrangler@latest
```

然后在 Worker 的设置里面绑定你的域名，一切就大功告成了。

## 关于国际用户

在 `src/src/index.ts` 中，默认使用的服务地址为中国杭州，阿里云不同地址的端点是不一样的，如果有不同需求请自行修改。

以下为部分地址参考，请以官网为准：

```
华东1（杭州）
RegionId: cn-hangzhou
Public Endpoint: dm.aliyuncs.com

新加坡
RegionId:ap-southeast-1
Public Endpoint: dm.ap-southeast-1.aliyuncs.com

美国（原悉尼）
RegionId: ap-southeast-2
Public Endpoint: dm.ap-southeast-2.aliyuncs.com

美国（新）
RegionId: us-east-1
Public Endpoint: dm.us-east-1.aliyuncs.com

德国（法兰克福）
RegionId: eu-central-1
Public Endpoint: dm.eu-central-1.aliyuncs.com
```
