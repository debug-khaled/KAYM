import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UsePipes,
} from "@nestjs/common";
import { ZodValidationPipe } from "../common/pipes/zod-validation.pipe";
import { AuthService } from "./auth.service";
import {
  loginSchema,
  registerSchema,
  type LoginDto,
  type RegisterDto,
} from "./auth.dto";
import { Patch } from "@nestjs/common"; // add to existing @nestjs/common import
import { updateProfileSchema, type UpdateProfileDto } from "./auth.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @UsePipes(new ZodValidationPipe(registerSchema))
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post("login")
  @UsePipes(new ZodValidationPipe(loginSchema))
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Get("me")
  me(@Headers("authorization") authHeader?: string) {
    return this.authService.me(authHeader);
  }

  @Patch("me")
  updateProfile(
    @Headers("authorization") authHeader: string | undefined,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(authHeader, body);
  }
}