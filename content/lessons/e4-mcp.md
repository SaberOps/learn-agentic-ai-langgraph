---
title: MCP, one plug for every tool
short: MCP
summary: An open protocol so a tool you write once works in any AI app that supports it.
minutes: 6
---
Say you've written a good tool for your library's catalogue. To use it in your editor, your chat app and your own agent, you would normally write three integrations.

The **Model Context Protocol** (MCP) is an open standard that turns these into one. You write a **server** that offers tools. Any app with an MCP **client** can use it.

```trace
{"title":"An app meets a new server","nodes":{"model":[0,0,"Model","model"],"app":[1,0,"AI app + client"],"server":[2,0,"MCP server","tool"],"db":[2,1,"Catalogue","store"]},"edges":["app>server~","server>app~","app>model~","model>app~","server>db"],"steps":[["app>server~","The app connects and asks what is on offer.",{"request":"list tools"}],["server>app~","The server describes its tools. The app needed no custom code.",{"tools":"copies_available(title)"}],["app>model~","The descriptions are given to the model like any other tool.",{"question":"Is Dune in?"}],["model>app~","The model asks for the tool.",{"request":"copies_available(Dune)"}],["app>server~","The app passes the call to the server."],["server>db","The server does the real work.",{"copies":"3"}],["server>app~","The result travels back along the same path.",{"result":"3"}]]}
```

## A server in a few lines

```python file=e4_mcp_server.py
```

Run it plainly and it tests itself in-process. With `--serve` it talks over standard input and output, which is how desktop apps launch local servers. Remote servers use HTTP instead.

> **Version note.** This uses version 2 of the Python SDK. Older tutorials import `FastMCP` from `mcp.server.fastmcp`; in v2 the class is `MCPServer`.

## What a server can offer

- **Tools**: actions the model can request.
- **Resources**: data the app can read, such as files or records.
- **Prompts**: ready-made templates a user can pick.

## Before you install someone's server

A local MCP server is a program running with your permissions. Its tool descriptions and results also go straight into your model's context. Install servers from people you trust, give them the narrowest access that works, and read [F2](/learn/f2-guardrails/) before connecting one to anything private.

If a tool is used by only one app, a plain function is simpler. MCP pays off when a tool is *shared*.

```quiz
[{"q":"What problem does MCP mainly solve?","o":["Models are too slow","Every app needs its own integration for the same tool","Context windows are too small"],"a":1,"why":"One server can work with every app that speaks the protocol."},
{"q":"Why be careful with third-party MCP servers?","o":["They only work with paid models","They replace your model with their own","They run code and put text in your model's context"],"a":2,"why":"You are trusting both the program and the words it feeds to your model."}]
```
