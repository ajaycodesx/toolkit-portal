import pytest

def test_register_user(client):
    response = client.post(
        "/api/v1/auth/register",
        json={"email": "tester@example.com", "password": "TestPassword123", "full_name": "Test User"}
    )
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "tester@example.com"
    assert "id" in data
    assert "role" in data
    
    # First user is admin, second user is regular user
    assert data["role"] == "admin"

def test_register_duplicate_user(client):
    # Try registering duplicate
    response = client.post(
        "/api/v1/auth/register",
        json={"email": "tester@example.com", "password": "AnotherPassword123", "full_name": "Another Tester"}
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "The user with this email already exists in the system"

def test_login_user(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "tester@example.com", "password": "TestPassword123"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"

def test_login_user_incorrect_password(client):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "tester@example.com", "password": "WrongPassword"}
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"

def test_get_profile(client):
    # First login to get token
    login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "tester@example.com", "password": "TestPassword123"}
    )
    token = login_resp.json()["access_token"]
    
    response = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["email"] == "tester@example.com"
