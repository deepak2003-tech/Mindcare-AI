import { SignJWT, jwtVerify } from "jose";

function getSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short");
  }

  return new TextEncoder().encode(secret);
}

export async function createToken(user) {
  return await new SignJWT({
    userId: user._id.toString(),
    email: user.email
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload;
  } catch {
    return null;
  }
}

export function setAuthCookie(res, token) {
  res.setHeader(
    "Set-Cookie",
    `mindcare_token=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`
  );
}

export function clearAuthCookie(res) {
  res.setHeader(
    "Set-Cookie",
    "mindcare_token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
  );
}

export function getAuthToken(req) {
  const cookies = req.headers.cookie || "";

  const cookie = cookies
    .split(";")
    .map(item => item.trim())
    .find(item => item.startsWith("mindcare_token="));

  return cookie ? cookie.substring("mindcare_token=".length) : null;
}
