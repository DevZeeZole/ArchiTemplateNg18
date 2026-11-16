import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class DataHelperService {
  // max lengths shared by every form: [attr.maxlength]="fieldMaxLength.name" + char counter
  fieldMaxLength = {
    name: 20,
    description: 200,
    designation: 20,
    remarks: 200,
    shortName: 20,
    email: 50,
    shortEmail: 20,
    longEmail: 150,
    firstName: 20,
    lastName: 20,
    address: 50,
    shortDescription: 50,
    code: 20,
    shortAddress: 20,
    mobileNumber: 20,
    phoneNumber: 20,
    nic: 20,
    reference: 150,
  };
  constructor(
  ) { }

  setUserData(loginData: any) {
    this.clearLoginData();
    this.JwtToken = loginData.jwt_token;
    this.UserPermission = loginData.userPermissions?.menuPermitted;
    this.UserDetails = loginData.userDetails;
    this.UserPermittedLocations = loginData.userPermittedLocations;
  }


  get JwtToken(): string {
    const token = localStorage.getItem(AppKeys.JwtToken) ?? "";
    return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
  }

  set JwtToken(key: string) {
    localStorage.setItem(AppKeys.JwtToken, key);
  }

  get UserDetails(): any {
    return this.readJson(AppKeys.UserDetails);
  }

  set UserDetails(key: any) {
    localStorage.setItem(AppKeys.UserDetails, JSON.stringify(key));
  }

  get UserPermission(): any {
    return this.readJson(AppKeys.UserPermission);
  }

  set UserPermission(key: any) {
    localStorage.setItem(AppKeys.UserPermission, JSON.stringify(key));
  }

  get UserPermittedLocations(): any {
    return this.readJson(AppKeys.UserPermittedLocations);
  }

  // Missing or corrupt session values return null instead of throwing (no session yet, cleared storage).
  private readJson(key: string): any {
    const settings = localStorage.getItem(key);
    if (!settings) {
      return null;
    }
    try {
      return JSON.parse(settings);
    } catch {
      return null;
    }
  }

  set UserPermittedLocations(key: any) {
    localStorage.setItem(AppKeys.UserPermittedLocations, JSON.stringify(key));
  }

  clearLoginData() {
    localStorage.removeItem(AppKeys.JwtToken);
    localStorage.removeItem(AppKeys.UserPermission);
    localStorage.removeItem(AppKeys.UserDetails);
    localStorage.removeItem(AppKeys.UserPermittedLocations);
  }

}

export class AppKeys {
  static readonly JwtToken = "jwt_token";
  static readonly UserPermission = "user_permission";
  static readonly UserDetails = "user_details";
  static readonly UserPermittedLocations = "permitted_locations";
}
