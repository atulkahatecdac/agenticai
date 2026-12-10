"""11_6 - Our shop server on the network, protected by tokens.

Until now every server ran on our own machine (stdio). In production a server
runs somewhere else and is reached over HTTP, so it must check who is calling:
every request has to carry the header  Authorization: Bearer <token>.
The token says WHO you are; the tool then decides WHAT you may see.
Start this first, then run 11_7 in a second terminal.
"""
import sqlite3
from pathlib import Path
from mcp.server import FastMCP
from mcp.server.auth.provider import AccessToken, TokenVerifier
from mcp.server.auth.settings import AuthSettings
from mcp.server.auth.middleware.auth_context import get_access_token

SHOP_DB = Path(__file__).parent.parent / "10_mcp" / "shop.db"

# Demo only: a real server gets these from a login server, never from code
TOKENS = {
    "staff-token": {"who": "Support staff", "scopes": ["orders:all"]},   # may see every order
    "asha-token":  {"who": "Asha Rao",      "scopes": ["orders:own"]},   # may see only her own
}


# Step 1 - Who are you? The SDK calls this for every request and refuses it (401) if we return None
class CheckToken(TokenVerifier):
    async def verify_token(self, token):
        user = TOKENS.get(token)
        if user:
            return AccessToken(token=token, client_id=user["who"], scopes=user["scopes"])
        return None


# Step 2 - The server, with the check switched on
mcp = FastMCP(
    "Shop Orders",
    token_verifier=CheckToken(),
    # In real OAuth, issuer_url is the login server that hands out the tokens. We fake it here.
    auth=AuthSettings(issuer_url="https://login.example.com",
                      resource_server_url="http://localhost:8000/mcp"),  # this server
    stateless_http=True,   # no session to keep: each request stands alone (easy to scale)
    log_level="WARNING",
)


# Step 3 - What may you see? The tool reads the caller from the token
@mcp.tool()
def get_customer_orders(customer_name: str) -> list[dict]:
    """Get all orders placed by a customer, by full name."""
    caller = get_access_token()
    if "orders:all" not in caller.scopes and customer_name != caller.client_id:
        raise ValueError(f"{caller.client_id} may not see the orders of {customer_name}")

    with sqlite3.connect(SHOP_DB) as con:
        con.row_factory = sqlite3.Row
        rows = con.execute("""
            SELECT o.id, o.product, o.amount, o.status, o.order_date
            FROM customers c JOIN orders o ON c.id = o.customer_id
            WHERE c.name = ?
        """, (customer_name,)).fetchall()
    return [dict(r) for r in rows]


# Step 4 - Serve over HTTP at http://localhost:8000/mcp (it keeps running until Ctrl+C)
print("Shop server running at http://localhost:8000/mcp - now run 11_7 in another terminal (Ctrl+C to stop)")
mcp.run(transport="streamable-http")
