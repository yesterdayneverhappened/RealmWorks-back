import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { LoginDto } from './dto/login.dto';
import { AuthService } from './auth.service';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from './guard/jwt.guard';

const tokenResponse = {
  schema: {
    type: 'object',
    properties: {
      accessToken: { type: 'string' },
      refreshToken: { type: 'string' },
    },
  },
};

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Log in and open a session' })
  @ApiOkResponse(tokenResponse)
  @ApiUnauthorizedResponse({ description: 'Email or password is wrong' })
  login(@Body() userLogin: LoginDto) {
    return this.authService.login(userLogin);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Exchange a refresh token for a new pair' })
  @ApiOkResponse(tokenResponse)
  @ApiUnauthorizedResponse()
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken)
  }

  @Post('logout')
  @ApiOperation({ summary: 'Close the session for this refresh token' })
  logout(@Body() dto: RefreshTokenDto) {
    return this.authService.logout(dto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List sessions of the current user' })
  @ApiUnauthorizedResponse()
  getSessions(@Req() req) {
    return this.authService.getSessions(req.user.id)
  }
}
