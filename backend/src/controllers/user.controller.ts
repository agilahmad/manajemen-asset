import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { UserService } from '../services/user.service';
import { Public } from '../auth/public.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';
import { Req } from '@nestjs/common';
import { ParseUUIDPipe } from '@nestjs/common';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Public()
  @Post('login')
  login(@Body() body: { username: string; password: string }) {
    return this.userService.login(body.username, body.password);
  }

  @Post('register')
  register(@Body() body: any) {
    return this.userService.create(body);
  }

  @Post('logout')
  logout() {
    return { message: 'Logged out successfully' };
  }

  @Post(':id/change-password')
  changePassword(
    @Param('id') id: string,
    @Body() body: { oldPassword: string; newPassword: string },
  ) {
    return this.userService.changePassword(
      id,
      body.oldPassword,
      body.newPassword,
    );
  }

  @Get(':id/permissions')
  async getPermissions(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
  ) {
    return {
      data: await this.userService.getPermissions(id),
    };
  }
  @Post(':id/permissions')
  addRole(@Param('id') id: string, @Body() body: { roleId: string }) {
    return this.userService.addRole(id, body.roleId);
  }

  @Get(':id/activity-logs')
  getActivityLogs(@Param('id') id: string) {
    return this.userService.getActivityLogs(id);
  }

  @Post(':id/activity-logs')
  createActivityLog(@Param('id') id: string, @Body() body: any) {
    return this.userService.createActivityLog(id, body);
  }
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Post()
  create(@Body() body: any) {
    return this.userService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.userService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
