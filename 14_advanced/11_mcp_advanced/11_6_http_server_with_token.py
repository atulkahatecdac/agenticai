"""11_6 - Our shop server on the network, protected by a token.

Until now every server ran on our own machine (stdio). In production a server
runs somewhere else and is reached over HTTP, so it must check who is calling:
every request has to carry the header  Authorization: Bearer <token>.
Start this first, then run 11_7 in a second terminal.
"""
import sqlite3
from pathlib import Path
from mcp.server import FastMCP
from mcp.server.auth.provider import AccessToken, TokenVerifier
from mcp.server.auth.settings import AuthSettings

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"
TOKEN = "shop-demo-token"   # demo only: a real server reads it from a secret store, never from code


# Step 1 - The guard: the SDK calls this for every request and refuses it (401) if we return None
class CheckToken(TokenVerifier):
    async def verify_token(self, token):
        if token == TOKEN:
            return AccessToken(token=token, client_id="shop-client", scopes=[])
        return None


# Step 2 - The server, with the guard switched on
mcp = FastMCP(
    "Shop Orders",
    token_verifier=CheckToken(),
    auth=AuthSettings(issuer_url="https://login.example.com",          # who hands out tokens (unused here)
                      resource_server_url="http://localhost:8000/mcp"),  # this server
    stateless_http=True,   # no session to keep: each request stands alone (easy to scale)
    log_level="WARNING",
)


# Step 3 - The same tool as 10_2
@mcp.tool()
def get_customer_orders(customer_name: str) -> list[dict]:
    """Get all orders placed by a customer, by full name."""
    with sqlite3.connect(SHOP_DB) as con:
        con.row_factory = sqlite3.Row
        rows = con.execute("""
            SELECT o.id, o.product, o.amount, o.status, o.order_date
            FROM customers c JOIN orders o ON c.id = o.customer_id
            WHERE c.name = ?
        """, (customer_name,)).fetchall()
    return [dict(r) for r in rows]


# Step 4 - Serve over HTTP at http://localhost:8000/mcp
mcp.run(transport="streamable-http")
