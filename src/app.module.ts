import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { createObserveModule } from '@nestjs/observe';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';
import { GalleryModule } from './gallery/gallery.module';
import { BarracasModule } from './barracas/barracas.module';
import { ProdutosModule } from './produtos/produtos.module';
import { CurtidasModule } from './curtidas/curtidas.module';
import { ComentariosModule } from './comentarios/comentarios.module';
import { FiltroModule } from './filtro/filtro.module';
import { FavoritoModule } from './favorito/favorito.module';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'app-feira',
    }),
    AuthenticationModule.forRoot({
      accessToken: {
        key: process.env.ACCESS_TOKEN_KEY ?? '',
        ttl: '1d',
      },
      refreshToken: false,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST,
      port: Number(process.env.DATABASE_PORT ?? 5432),
      username: process.env.DATABASE_USERNAME,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      autoLoadEntities: true,
      synchronize: process.env.DATABASE_SYNCHRONIZE === 'true',
    }),
    UsersModule,
    AuthModule,
    PostsModule,
    GalleryModule,
    BarracasModule,
    ProdutosModule,
    CurtidasModule,
    ComentariosModule,
    FiltroModule,
    FavoritoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
