---
title: nong
language_tabs:
  - shell: Shell
  - http: HTTP
  - javascript: JavaScript
  - ruby: Ruby
  - python: Python
  - php: PHP
  - java: Java
  - go: Go
toc_footers: []
includes: []
search: true
code_clipboard: true
highlight_theme: darkula
headingLevel: 2
generator: "@tarslib/widdershins v4.0.30"

---

# nong

Base URLs:

# Authentication

* API Key (apikey-header-Authorization)
    - Parameter Name: **Authorization**, in: header. 

# 图片接口

## POST 上传图片

POST /api/image/upload

> Body 请求参数

```yaml
image: file://D:\develop\Python-study\dataset\1.jpg
farm: 华师
area: 区域一

```

### 请求参数

|名称|位置|类型|必选|说明|
|---|---|---|---|---|
|Authorization|header|string| 否 |none|
|body|body|object| 否 |none|
|» image|body|string(binary)| 否 |none|
|» farm|body|string| 否 |农场|
|» area|body|string| 否 |区域|

> 返回示例

> 200 Response

```json
{
  "code": 200,
  "info": "success",
  "data": {
    "imageId": "929a1dfb5e9a4135b26ae1171a8726bc",
    "imageUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/929a1dfb5e9a4135b26ae1171a8726bc.png"
  }
}
```

### 返回结果

|状态码|状态码含义|说明|数据模型|
|---|---|---|---|
|200|[OK](https://tools.ietf.org/html/rfc7231#section-6.3.1)|none|[ResponseImageResponse](#schemaresponseimageresponse)|

## POST 执行检测

POST /api/image/execute

### 请求参数

|名称|位置|类型|必选|说明|
|---|---|---|---|---|
|imageId|query|string| 否 |none|
|Authorization|header|string| 否 |none|

> 返回示例

```json
{
  "code": 0,
  "info": "",
  "data": {
    "originImageId": "",
    "resultImageId": "",
    "originUrl": "",
    "resultUrl": "",
    "hasVirus": false
  }
}
```

```json
{
  "code": 200,
  "info": "success",
  "data": {
    "originImageId": "929a1dfb5e9a4135b26ae1171a8726bc",
    "resultImageId": null,
    "originUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/929a1dfb5e9a4135b26ae1171a8726bc.png",
    "resultUrl": null,
    "hasVirus": false
  }
}
```

```json
{
  "code": 200,
  "info": "success",
  "data": {
    "originImageId": "0c7b421c8b2d4e88b126dc86af9ce48d",
    "resultImageId": "91a077d6a8694756a4f28c51d0c1f3d7",
    "originUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/0c7b421c8b2d4e88b126dc86af9ce48d.jpg",
    "resultUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/91a077d6a8694756a4f28c51d0c1f3d7.jpg",
    "hasVirus": true
  }
}
```

### 返回结果

|状态码|状态码含义|说明|数据模型|
|---|---|---|---|
|200|[OK](https://tools.ietf.org/html/rfc7231#section-6.3.1)|none|[ResponseDetectResponse](#schemaresponsedetectresponse)|

## GET 查询未检测的图片

GET /api/image/undetected

### 请求参数

|名称|位置|类型|必选|说明|
|---|---|---|---|---|
|farm|query|string| 否 |none|
|area|query|string| 否 |none|
|Authorization|header|string| 否 |none|

> 返回示例

> 200 Response

```json
{
  "code": 200,
  "info": "success",
  "data": [
    {
      "imageId": "a89696320bff4aeda659540ab9fd6142",
      "imageUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/a89696320bff4aeda659540ab9fd6142.png"
    },
    {
      "imageId": "36c6c819cba7492ab918946189bd6eb8",
      "imageUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/36c6c819cba7492ab918946189bd6eb8.jpg"
    }
  ]
}
```

### 返回结果

|状态码|状态码含义|说明|数据模型|
|---|---|---|---|
|200|[OK](https://tools.ietf.org/html/rfc7231#section-6.3.1)|none|[ResponseListImageResponse](#schemaresponselistimageresponse)|

## GET 查询图片

GET /api/image

### 请求参数

|名称|位置|类型|必选|说明|
|---|---|---|---|---|
|farm|query|string| 否 |none|
|area|query|string| 否 |none|
|Authorization|header|string| 否 |none|

> 返回示例

> 200 Response

```json
{
  "code": 200,
  "info": "success",
  "data": [
    [
      {
        "imageId": "929a1dfb5e9a4135b26ae1171a8726bc",
        "imageUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/929a1dfb5e9a4135b26ae1171a8726bc.png"
      },
      {
        "imageId": "929a1dfb5e9a4135b26ae1171a8726bc",
        "imageUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/929a1dfb5e9a4135b26ae1171a8726bc.png"
      }
    ],
    [
      {
        "imageId": "929a1dfb5e9a4135b26ae1171a8726bc",
        "imageUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/929a1dfb5e9a4135b26ae1171a8726bc.png"
      },
      {
        "imageId": "929a1dfb5e9a4135b26ae1171a8726bc",
        "imageUrl": "https://autogo.oss-cn-guangzhou.aliyuncs.com/analysis/929a1dfb5e9a4135b26ae1171a8726bc.png"
      }
    ]
  ]
}
```

### 返回结果

|状态码|状态码含义|说明|数据模型|
|---|---|---|---|
|200|[OK](https://tools.ietf.org/html/rfc7231#section-6.3.1)|none|[ResponseListListImageResponse](#schemaresponselistlistimageresponse)|

## GET 下载图片

GET /api/image/picture

### 请求参数

|名称|位置|类型|必选|说明|
|---|---|---|---|---|
|filePath|query|string| 否 |none|
|Authorization|header|string| 否 |none|

> 返回示例

> 200 Response

```json
{}
```

### 返回结果

|状态码|状态码含义|说明|数据模型|
|---|---|---|---|
|200|[OK](https://tools.ietf.org/html/rfc7231#section-6.3.1)|none|Inline|

### 返回数据结构

# 数据模型

<h2 id="tocS_DetectResponse">DetectResponse</h2>

<a id="schemadetectresponse"></a>
<a id="schema_DetectResponse"></a>
<a id="tocSdetectresponse"></a>
<a id="tocsdetectresponse"></a>

```json
{
  "originImageId": "string",
  "resultImageId": "string",
  "originUrl": "string",
  "resultUrl": "string",
  "hasVirus": true
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|originImageId|string|false|none||none|
|resultImageId|string|false|none||none|
|originUrl|string|false|none||none|
|resultUrl|string|false|none||none|
|hasVirus|boolean|false|none||none|

<h2 id="tocS_ResponseDetectResponse">ResponseDetectResponse</h2>

<a id="schemaresponsedetectresponse"></a>
<a id="schema_ResponseDetectResponse"></a>
<a id="tocSresponsedetectresponse"></a>
<a id="tocsresponsedetectresponse"></a>

```json
{
  "code": 0,
  "info": "string",
  "data": {
    "originImageId": "string",
    "resultImageId": "string",
    "originUrl": "string",
    "resultUrl": "string",
    "hasVirus": true
  }
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|code|integer|false|none||none|
|info|string|false|none||none|
|data|[DetectResponse](#schemadetectresponse)|false|none||none|

<h2 id="tocS_ResponseImageResponse">ResponseImageResponse</h2>

<a id="schemaresponseimageresponse"></a>
<a id="schema_ResponseImageResponse"></a>
<a id="tocSresponseimageresponse"></a>
<a id="tocsresponseimageresponse"></a>

```json
{
  "code": 0,
  "info": "string",
  "data": {
    "imageId": "string",
    "imageUrl": "string"
  }
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|code|integer|false|none||none|
|info|string|false|none||none|
|data|[ImageResponse](#schemaimageresponse)|false|none||none|

<h2 id="tocS_ImageResponse">ImageResponse</h2>

<a id="schemaimageresponse"></a>
<a id="schema_ImageResponse"></a>
<a id="tocSimageresponse"></a>
<a id="tocsimageresponse"></a>

```json
{
  "imageId": "string",
  "imageUrl": "string"
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|imageId|string|false|none||none|
|imageUrl|string|false|none||none|

<h2 id="tocS_ResponseListListImageResponse">ResponseListListImageResponse</h2>

<a id="schemaresponselistlistimageresponse"></a>
<a id="schema_ResponseListListImageResponse"></a>
<a id="tocSresponselistlistimageresponse"></a>
<a id="tocsresponselistlistimageresponse"></a>

```json
{
  "code": 0,
  "info": "string",
  "data": [
    [
      {
        "imageId": "string",
        "imageUrl": "string"
      }
    ]
  ]
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|code|integer|false|none||none|
|info|string|false|none||none|
|data|[array]|false|none||none|

<h2 id="tocS_ResponseListImageResponse">ResponseListImageResponse</h2>

<a id="schemaresponselistimageresponse"></a>
<a id="schema_ResponseListImageResponse"></a>
<a id="tocSresponselistimageresponse"></a>
<a id="tocsresponselistimageresponse"></a>

```json
{
  "code": 0,
  "info": "string",
  "data": [
    {
      "imageId": "string",
      "imageUrl": "string"
    }
  ]
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|code|integer|false|none||none|
|info|string|false|none||none|
|data|[[ImageResponse](#schemaimageresponse)]|false|none||none|

