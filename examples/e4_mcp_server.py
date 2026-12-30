import asyncio
import sys

from mcp import Client
from mcp.server import MCPServer

server = MCPServer("library")
BOOKS = {"dune": 3, "emma": 0}


@server.tool()
def copies_available(title: str) -> int:
    """How many copies of a book are on the shelf right now."""
    return BOOKS.get(title.lower(), 0)


async def try_it():
    async with Client(server) as client:  # in-process, handy for tests
        listing = await client.list_tools()
        print("tools:", [t.name for t in listing.tools])
        result = await client.call_tool("copies_available", {"title": "Dune"})
        print("Dune:", result.structured_content)


if __name__ == "__main__":
    if "--serve" in sys.argv:
        server.run()  # talks over stdin/stdout, for a real MCP app
    else:
        asyncio.run(try_it())
