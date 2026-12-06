"""Integration tests for GET /api/v1/users user search."""

from uuid import uuid4

from fastapi import status
from fastapi.testclient import TestClient


def _register(
    api_client: TestClient,
    *,
    email: str | None = None,
    name: str | None = None,
) -> dict:
    response = api_client.post(
        "/api/v1/auth/register",
        json={
            "email": email or f"user{uuid4()}@example.com",
            "password": "password12345",
            "name": name,
        },
    )
    assert response.status_code == status.HTTP_201_CREATED
    return response.json()


def test_search_requires_auth(api_client: TestClient) -> None:
    response = api_client.get("/api/v1/users/", params={"q": "alice"})
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


def test_search_empty_or_short_query_returns_empty(api_client: TestClient) -> None:
    _register(api_client, name="Alice Example", email="alice@example.com")

    empty = api_client.get("/api/v1/users/", params={"q": ""})
    assert empty.status_code == status.HTTP_200_OK
    assert empty.json() == []

    short = api_client.get("/api/v1/users/", params={"q": "a"})
    assert short.status_code == status.HTTP_200_OK
    assert short.json() == []

    whitespace = api_client.get("/api/v1/users/", params={"q": "  "})
    assert whitespace.status_code == status.HTTP_200_OK
    assert whitespace.json() == []


def test_search_matches_name_and_email_case_insensitive(
    api_client: TestClient,
) -> None:
    alice = _register(api_client, name="Alice Example", email="alice@example.com")
    # Second user under a fresh cookie — still searchable globally.
    bob = _register(api_client, name="Bob Builder", email="bob@example.com")

    by_name = api_client.get("/api/v1/users/", params={"q": "ali"})
    assert by_name.status_code == status.HTTP_200_OK
    name_ids = [row["id"] for row in by_name.json()]
    assert str(alice["id"]) in name_ids
    assert str(bob["id"]) not in name_ids
    assert set(by_name.json()[0].keys()) == {"id", "email", "name"}
    assert "password_hash" not in by_name.json()[0]

    by_email = api_client.get("/api/v1/users/", params={"q": "BOB@"})
    assert by_email.status_code == status.HTTP_200_OK
    email_ids = [row["id"] for row in by_email.json()]
    assert str(bob["id"]) in email_ids
    assert str(alice["id"]) not in email_ids


def test_search_no_match_returns_empty(api_client: TestClient) -> None:
    _register(api_client, name="Carol", email="carol@example.com")
    response = api_client.get("/api/v1/users/", params={"q": "zzzz-nope"})
    assert response.status_code == status.HTTP_200_OK
    assert response.json() == []


def test_search_prefix_ranked_before_contains(api_client: TestClient) -> None:
    _register(api_client, name="Sam Rao", email="sam@example.com")
    _register(api_client, name="Awesome Sam", email="awesome.sam@example.com")
    # Authenticated as last registrant.
    response = api_client.get("/api/v1/users/", params={"q": "sam"})
    assert response.status_code == status.HTTP_200_OK
    names = [row["name"] for row in response.json()]
    assert "Sam Rao" in names
    assert "Awesome Sam" in names
    assert names.index("Sam Rao") < names.index("Awesome Sam")
