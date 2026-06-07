import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class AppLogger {
  private logger = new Logger("ldequipreserve");

  setContext(context: string) {
    this.logger = new Logger(context);
  }

  log(message: string) {
    this.logger.log(message);
  }

  info(message: string) {
    this.logger.log(message);
  }

  warn(message: string) {
    this.logger.warn(message);
  }

  error(message: string, trace?: string) {
    this.logger.error(message, trace);
  }

  debug(message: string) {
    this.logger.debug(message);
  }

  verbose(message: string) {
    this.logger.verbose(message);
  }
}
