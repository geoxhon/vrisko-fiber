import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class HcnService {
  constructor(private readonly http: HttpService) {}

  async checkAvailability(zip: string): Promise<boolean> {
    const response = await firstValueFrom(
      this.http.post(
        'https://www.hcn.gr/wp-content/themes/hcn/ajax-check-zipcode.php',
        new URLSearchParams({ zip }).toString(),
        {
          headers: {
            'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'x-requested-with': 'XMLHttpRequest',
          },
        },
      ),
    );

    const data = response.data;
    return data?.found === 1;
  }
}