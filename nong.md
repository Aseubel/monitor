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

# SensorController

## GET 获取历史数据

GET /api/sensor/history

### 请求参数

|名称|位置|类型|必选|说明|
|---|---|---|---|---|
|startTime|query|string| 是 |none|
|endTime|query|string| 是 |none|
|areaId|query|integer| 否 |none|
|sensorTypeId|query|integer| 否 |none|
|current|query|integer| 是 |none|
|size|query|integer| 是 |none|
|Authorization|header|string| 否 |none|

> 返回示例

> 200 Response

```json
{
  "code": 200,
  "info": "success",
  "data": {
    "records": [
      {
        "id": 1655433,
        "sensorParamId": 32,
        "sensorId": 3,
        "value": 618,
        "dataTime": "2025-04-01 21:16:40",
        "sensorName": "华师3合1环境传感器1",
        "paramName": "二氧化碳",
        "paramSign": "ppm"
      },
      {
        "id": 1655432,
        "sensorParamId": 31,
        "sensorId": 3,
        "value": 20.3,
        "dataTime": "2025-04-01 21:16:40",
        "sensorName": "华师3合1环境传感器1",
        "paramName": "温度",
        "paramSign": "℃"
      },
      {
        "id": 1655431,
        "sensorParamId": 30,
        "sensorId": 3,
        "value": 77.3,
        "dataTime": "2025-04-01 21:16:40",
        "sensorName": "华师3合1环境传感器1",
        "paramName": "湿度",
        "paramSign": "%"
      },
      {
        "id": 1655430,
        "sensorParamId": 33,
        "sensorId": 5,
        "value": 512,
        "dataTime": "2025-04-01 21:16:37",
        "sensorName": "华师纯光照传感器2",
        "paramName": "光照度",
        "paramSign": "lux"
      },
      {
        "id": 1655429,
        "sensorParamId": 33,
        "sensorId": 4,
        "value": 3,
        "dataTime": "2025-04-01 21:16:33",
        "sensorName": "华师纯光照传感器1",
        "paramName": "光照度",
        "paramSign": "lux"
      },
      {
        "id": 1655428,
        "sensorParamId": 32,
        "sensorId": 6,
        "value": 606,
        "dataTime": "2025-04-01 21:16:29",
        "sensorName": "华师3合1环境传感器2",
        "paramName": "二氧化碳",
        "paramSign": "ppm"
      },
      {
        "id": 1655427,
        "sensorParamId": 31,
        "sensorId": 6,
        "value": 20.6,
        "dataTime": "2025-04-01 21:16:29",
        "sensorName": "华师3合1环境传感器2",
        "paramName": "温度",
        "paramSign": "℃"
      },
      {
        "id": 1655426,
        "sensorParamId": 30,
        "sensorId": 6,
        "value": 76.2,
        "dataTime": "2025-04-01 21:16:29",
        "sensorName": "华师3合1环境传感器2",
        "paramName": "湿度",
        "paramSign": "%"
      },
      {
        "id": 1655425,
        "sensorParamId": 33,
        "sensorId": 8,
        "value": 17,
        "dataTime": "2025-04-01 21:16:26",
        "sensorName": "华师纯光照传感器4",
        "paramName": "光照度",
        "paramSign": "lux"
      },
      {
        "id": 1655424,
        "sensorParamId": 33,
        "sensorId": 7,
        "value": 75,
        "dataTime": "2025-04-01 21:16:22",
        "sensorName": "华师纯光照传感器3",
        "paramName": "光照度",
        "paramSign": "lux"
      }
    ],
    "total": 18017,
    "size": 10,
    "current": 1,
    "pages": 1802
  }
}
```

### 返回结果

|状态码|状态码含义|说明|数据模型|
|---|---|---|---|
|200|[OK](https://tools.ietf.org/html/rfc7231#section-6.3.1)|none|[ResponsePageSensorHistoryData](#schemaresponsepagesensorhistorydata)|

# 数据模型

<h2 id="tocS_SensorHistoryData">SensorHistoryData</h2>

<a id="schemasensorhistorydata"></a>
<a id="schema_SensorHistoryData"></a>
<a id="tocSsensorhistorydata"></a>
<a id="tocssensorhistorydata"></a>

```json
{
  "id": 0,
  "sensorParamId": 0,
  "sensorId": 0,
  "value": 0,
  "dataTime": "string",
  "sensorName": "string",
  "paramName": "string",
  "paramSign": "string"
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|id|integer|false|none||none|
|sensorParamId|integer|false|none||none|
|sensorId|integer|false|none||none|
|value|number|false|none||none|
|dataTime|string|false|none||none|
|sensorName|string|false|none||none|
|paramName|string|false|none||none|
|paramSign|string|false|none||none|

<h2 id="tocS_OrderItem">OrderItem</h2>

<a id="schemaorderitem"></a>
<a id="schema_OrderItem"></a>
<a id="tocSorderitem"></a>
<a id="tocsorderitem"></a>

```json
{
  "column": "string",
  "asc": true
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|column|string|false|none||none|
|asc|boolean|false|none||none|

<h2 id="tocS_PageSensorHistoryData">PageSensorHistoryData</h2>

<a id="schemapagesensorhistorydata"></a>
<a id="schema_PageSensorHistoryData"></a>
<a id="tocSpagesensorhistorydata"></a>
<a id="tocspagesensorhistorydata"></a>

```json
{
  "records": [
    {
      "id": 0,
      "sensorParamId": 0,
      "sensorId": 0,
      "value": 0,
      "dataTime": "string",
      "sensorName": "string",
      "paramName": "string",
      "paramSign": "string"
    }
  ],
  "total": 0,
  "size": 0,
  "current": 0,
  "orders": [
    {
      "column": "string",
      "asc": true
    }
  ],
  "optimizeCountSql": true,
  "searchCount": true,
  "optimizeJoinOfCountSql": true,
  "maxLimit": 0,
  "countId": "string"
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|records|[[SensorHistoryData](#schemasensorhistorydata)]|false|none||none|
|total|integer(int64)|false|none||none|
|size|integer(int64)|false|none||none|
|current|integer(int64)|false|none||none|
|orders|[[OrderItem](#schemaorderitem)]|false|none||none|
|optimizeCountSql|boolean|false|none||none|
|searchCount|boolean|false|none||none|
|optimizeJoinOfCountSql|boolean|false|none||none|
|maxLimit|integer(int64)|false|none||none|
|countId|string|false|none||none|

<h2 id="tocS_ResponsePageSensorHistoryData">ResponsePageSensorHistoryData</h2>

<a id="schemaresponsepagesensorhistorydata"></a>
<a id="schema_ResponsePageSensorHistoryData"></a>
<a id="tocSresponsepagesensorhistorydata"></a>
<a id="tocsresponsepagesensorhistorydata"></a>

```json
{
  "code": 0,
  "info": "string",
  "data": {
    "records": [
      {
        "id": 0,
        "sensorParamId": 0,
        "sensorId": 0,
        "value": 0,
        "dataTime": "string",
        "sensorName": "string",
        "paramName": "string",
        "paramSign": "string"
      }
    ],
    "total": 0,
    "size": 0,
    "current": 0,
    "orders": [
      {
        "column": "string",
        "asc": true
      }
    ],
    "optimizeCountSql": true,
    "searchCount": true,
    "optimizeJoinOfCountSql": true,
    "maxLimit": 0,
    "countId": "string"
  }
}

```

### 属性

|名称|类型|必选|约束|中文名|说明|
|---|---|---|---|---|---|
|code|integer|false|none||none|
|info|string|false|none||none|
|data|[PageSensorHistoryData](#schemapagesensorhistorydata)|false|none||none|

