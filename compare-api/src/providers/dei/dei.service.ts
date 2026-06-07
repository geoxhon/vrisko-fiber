import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class DeiService {
  constructor(private readonly http: HttpService) {}

  async checkAvailability(zip: string, street: string, strNo: string): Promise<boolean> {
    try {
      const address = `${street} ${strNo}`;
      const url = `https://deifiberinterest.dei.gr/api/status`;

      const { data } = await firstValueFrom(
        this.http.get(url, {
          params: {
            zipCode: zip,
            address: address,
          },
          headers: {
            'accept': '*/*',
            'accept-language': 'en-US,en;q=0.9,el-GR;q=0.8,el;q=0.7,ru;q=0.6',
            'priority': 'u=1, i',
            'referer': 'https://deifiberinterest.dei.gr/',
            'request-id': '|615056745615431ebf3a3ec8f136f7a8.1474680d015e48e1',
            'sec-ch-ua': '"Not)A;Brand";v="8", "Chromium";v="138", "Google Chrome";v="138"',
            'sec-ch-ua-mobile': '?0',
            'sec-ch-ua-platform': '"macOS"',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-origin',
            'traceparent': '00-615056745615431ebf3a3ec8f136f7a8-1474680d015e48e1-01',
            'user-agent':
              'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36',
            // optional: cookies if absolutely required
            'cookie':
              'visid_incap_3157974=bN/YGQIfQVy6XNTwh6AhOtLupWgAAAAAQUIPAAAAAAAgeRDkgnQrq5x059iz24q1; ai_user=ere5jAaYb0qH72NGdocTjP|2025-08-20T15:51:01.428Z; incap_ses_1689_3157974=GWmFR0AnATpLbnS57IhwF1QormgAAAAARlnC3K5Tp2hBqQUUX+QXPQ==; incap_ses_1855_3157974=wMS+b385Wx4lqbNVLEm+GW8ormgAAAAAxqVgTaI7kZz7DZG1m8YWXg==; userJourney=step1; ai_session=z3qjbg+mTgsIV8znfDpS+J|1756244070987|1756244135939',
          },
        }),
      );

      console.log(data);

      return data?.status === 'SUCCESS' && Object.keys(data.data || {}).length > 0;
    } catch (error) {
      console.error('Error checking availability:', error.message);
      return false;
    }
  }
}