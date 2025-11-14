import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  Ip,
  Headers,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterMerchantDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterMerchantDto) {
    const user = await this.authService.registerMerchant(dto);
    return {
      success: true,
      message: 'Merchant registered successfully. Please wait for admin approval.',
      data: {
        id: user.id,
        email: user.email,
        merchantProfile: {
          id: user.merchantProfile?.id,
          businessName: user.merchantProfile?.businessName,
          status: user.merchantProfile?.status,
        },
      },
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string,
  ) {
    const user = await this.authService.validateLogin(dto, ipAddress, userAgent);

    // Generate JWT tokens
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.accessTokenSecret'),
      expiresIn: this.configService.get<string>('jwt.accessTokenTtl') || '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('jwt.refreshTokenSecret'),
      expiresIn: this.configService.get<string>('jwt.refreshTokenTtl') || '7d',
    });

    return {
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          merchantProfile: user.merchantProfile
            ? {
                id: user.merchantProfile.id,
                businessName: user.merchantProfile.businessName,
                status: user.merchantProfile.status,
                balance: user.merchantProfile.balance.toString(),
              }
            : null,
        },
      },
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Request() req: any) {
    return {
      success: true,
      data: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
        merchantProfile: req.user.merchantProfile
          ? {
              id: req.user.merchantProfile.id,
              businessName: req.user.merchantProfile.businessName,
              businessType: req.user.merchantProfile.businessType,
              status: req.user.merchantProfile.status,
              balance: req.user.merchantProfile.balance.toString(),
            }
          : null,
      },
    };
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('jwt.refreshTokenSecret'),
      });

      const newPayload = {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
      };

      const newAccessToken = this.jwtService.sign(newPayload, {
        secret: this.configService.get<string>('jwt.accessTokenSecret'),
        expiresIn: this.configService.get<string>('jwt.accessTokenTtl') || '15m',
      });

      return {
        success: true,
        data: {
          accessToken: newAccessToken,
        },
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }
}

