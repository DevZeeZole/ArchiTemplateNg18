import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { DataHelperService } from '../../helpers/data-helper.service';

@Injectable({
  providedIn: 'root'
})
export class DataAccessService {
  public Request: BehaviorSubject<number> = new BehaviorSubject(0);
  private RequestCount = 0;
  AppData: any;
  constructor(
    private http: HttpClient,
    private dataHelper: DataHelperService
  ) {} 

  _POST(url: string, body: any, spinner = true): Observable<AppResponse> {
    if (spinner) {
      this.Request.next(++this.RequestCount);
    }
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    return this.http.post<MapperResponse>(url,body, { headers, observe: 'response' }).pipe(
      map((response) => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return this.mapToAppResponse(response.body!, response.status);
      }),
      catchError(error => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return of(this.mapToAppResponse(error.error!, error.status));
      })
    );
  }

  GET(url: string, spinner = true): Observable<AppResponse> {
    if (spinner) {
      this.Request.next(++this.RequestCount);
    }
    let headers = new HttpHeaders().set("Authorization", this.dataHelper.JwtToken);
    return this.http.get<MapperResponse>(url, { headers, observe: 'response' }).pipe(
      map((response) => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return this.mapToAppResponse(response.body!, response.status);
      }),
      catchError(error => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return of(this.mapToAppResponse(error.error!, error.status));
      })
    );
  }

  POST(url: string, body: any, spinner = true): Observable<AppResponse> {
    if (spinner) {
      this.Request.next(++this.RequestCount);
    }
    let headers = new HttpHeaders().set("Authorization", this.dataHelper.JwtToken);
    return this.http.post<MapperResponse>(url, body, { headers, observe: 'response' }).pipe(
      map((response) => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return this.mapToAppResponse(response.body!, response.status);
      }),
      catchError(error => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return of(this.mapToAppResponse(error.error!, error.status));
      })
    );
  }

  PUT(url: string, body: any, spinner = true): Observable<AppResponse> {
    if (spinner) {
      this.Request.next(++this.RequestCount);
    }
    let headers = new HttpHeaders().set("Authorization", this.dataHelper.JwtToken);
    return this.http.put<MapperResponse>(url, body, { headers, observe: 'response' }).pipe(
      map((response) => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return this.mapToAppResponse(response.body!, response.status);
      }),
      catchError(error => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return of(this.mapToAppResponse(error.error!, error.status));
      })
    );
  }

  DELETE(url: string, body: any, spinner = true): Observable<AppResponse> {
    if (spinner) {
      this.Request.next(++this.RequestCount);
    }
    let headers = new HttpHeaders().set("Authorization", this.dataHelper.JwtToken);
    return this.http.request<MapperResponse>('DELETE', url, { headers, body, observe: 'response' }).pipe(
      map((response) => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return this.mapToAppResponse(response.body!, response.status);
      }),
      catchError(error => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return of(this.mapToAppResponse(error.error!, error.status));
      })
    );
  }

  _DELETE(url: string, spinner = true): Observable<AppResponse> {
    if (spinner) {
      this.Request.next(++this.RequestCount);
    }
    let headers = new HttpHeaders().set("Authorization", this.dataHelper.JwtToken);
    return this.http.delete<MapperResponse>(url, { headers, observe: 'response' }).pipe(
      map((response) => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return this.mapToAppResponse(response.body!, response.status);
      }),
      catchError(error => {
        if (spinner) {
          this.Request.next(--this.RequestCount);
        }
        return of(this.mapToAppResponse(error.error!, error.status));
      })
    );
  }

  private mapToAppResponse(mapperResponse: MapperResponse, httpStatus: any): AppResponse {
    let appResponse = new AppResponse();
    appResponse.isSuccessful = mapperResponse.isSuccessful;
    appResponse.dataSet = mapperResponse.data;
    appResponse.message = mapperResponse.message;
    appResponse.errorMessage = mapperResponse.errorMessage;
    appResponse.httpStatus = httpStatus;
    appResponse.errorCode = mapperResponse.errorCode;
    return appResponse;
  }

}

export class AppResponse {
  isSuccessful = false;
  message = "";
  errorMessage = "";
  dataSet: any;
  httpStatus: any;
  errorCode: any;
}

export class MapperResponse {
  data: any
  message: any;
  errorMessage: any;
  isSuccessful = false;
  errorCode :any;
}