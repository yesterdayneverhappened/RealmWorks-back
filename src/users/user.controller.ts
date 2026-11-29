import { Body, Controller, Delete, Get, Param, Patch, Post, Request, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { UserService } from "./user.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { JwtAuthGuard } from "src/auth/guard/jwt.guard";
import { CurrentUser } from "src/auth/decorator/current-user.decorator";
import { UpdateUserDto } from "./dto/update-user.dto";
import { use } from "passport";
import { UpdatePasswordDto } from "./dto/update-password.dto";

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Get()
  @ApiOperation({ summary: 'List users' })
  getUsers() {
    return this.userService.getUsers();
  }

  @Post()
  @ApiOperation({ summary: 'Register a user' })
  createUser(@Body() userCreateDto: CreateUserDto) {
    return this.userService.createUser(userCreateDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me/password')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change the current user password' })
  @ApiUnauthorizedResponse()
  updatePassword(
      @CurrentUser() user: { id:string },
      @Body() dto: UpdatePasswordDto,
  ) {
      return this.userService.updatePassword(user.id, dto)
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the current user' })
  @ApiUnauthorizedResponse()
  getMe(@CurrentUser() user: { id: string }) {
      return this.userService.getMe(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update the current user' })
  @ApiUnauthorizedResponse()
  updateMe(
      @CurrentUser() user: { id: string },
      @Body() updateUserDto: UpdateUserDto
  ) {
      return this.userService.updateMe(user.id, updateUserDto)
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a public profile' })
  getUser(@Param('id') id:string) {
      return this.userService.getUser(id)
  }
}
