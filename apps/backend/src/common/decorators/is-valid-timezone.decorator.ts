import { registerDecorator } from 'class-validator';

export function IsValidTimezone() {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isValidTimezone',
      target: object.constructor,
      propertyName,
      validator: {
        validate(value: unknown) {
          try {
            new Intl.DateTimeFormat('en-US', {
              timeZone: value as string,
            });

            return true;
          } catch {
            return false;
          }
        },
        defaultMessage() {
          return 'Указана некорректная временная зона';
        },
      },
    });
  };
}
