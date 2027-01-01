import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { users } from "@workspace/db";
import { DRIZZLE_DB } from "../database/database.constants";
import type { DrizzleDb } from "../database/drizzle.types";
import type { LoginDto, RegisterDto, UpdateProfileDto } from "./auth.dto";

const JWT_SECRET = process.env.JWT_SECRET || "dev-only-change-me";
const JWT_EXPIRES_IN = "7d";

@Injectable()
export class AuthService {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: DrizzleDb,
  ) {}

  private signToken(userId: number, email: string) {
    return jwt.sign({ sub: userId, email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
  }

  private toPublicUser(user: typeof users.$inferSelect) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };
  }

  async register(dto: RegisterDto) {
    const existing = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (existing.length > 0) {
      throw new ConflictException("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const [created] = await this.db
      .insert(users)
      .values({
        name: dto.name,
        email: dto.email,
        passwordHash,
      })
      .returning();

    return {
      token: this.signToken(created.id, created.email),
      user: this.toPublicUser(created),
    };
  }

  async login(dto: LoginDto) {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, dto.email))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    return {
      token: this.signToken(user.id, user.email),
      user: this.toPublicUser(user),
    };
  }

  async updateProfile(authHeader: string | undefined, dto: UpdateProfileDto) {
    const { user: current } = await this.me(authHeader);

    const [updated] = await this.db
      .update(users)
      .set({ name: dto.name })
      .where(eq(users.id, current.id))
      .returning();

    return { user: this.toPublicUser(updated) };
  }

  async me(authHeader?: string) {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing or invalid token.");
    }

    const token = authHeader.slice(7);
    let payload: { sub: number; email: string };
    try {
        payload = jwt.verify(token, JWT_SECRET) as unknown as {
        sub: number;
        email: string;
};


    } catch {
      throw new UnauthorizedException("Invalid or expired token.");
    }

    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, payload.sub))
      .limit(1);

    if (!user) {
      throw new UnauthorizedException("User not found.");
    }

    return { user: this.toPublicUser(user) };
  }
}