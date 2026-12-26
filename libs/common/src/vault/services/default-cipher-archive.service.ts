import { combineLatest, filter, firstValueFrom, map, Observable, of, shareReplay } from "rxjs";

import { ApiService } from "../../abstractions/api.service";
import { BillingAccountProfileStateService } from "../../billing/abstractions";
import { ListResponse } from "../../models/response/list.response";
import { EnvironmentService } from "../../platform/abstractions/environment.service";
import { isJustVaultEnvironment } from "../../platform/misc/just-vault-environment";
import { CipherId, UserId } from "../../types/guid";
import { CipherArchiveService } from "../abstractions/cipher-archive.service";
import { CipherService } from "../abstractions/cipher.service";
import { CipherData } from "../models/data/cipher.data";
import {
  CipherBulkArchiveRequest,
  CipherBulkUnarchiveRequest,
} from "../models/request/cipher-bulk-archive.request";
import { CipherResponse } from "../models/response/cipher.response";
import { CipherViewLike, CipherViewLikeUtils } from "../utils/cipher-view-like-utils";

export class DefaultCipherArchiveService implements CipherArchiveService {
  constructor(
    private cipherService: CipherService,
    private apiService: ApiService,
    private billingAccountProfileStateService: BillingAccountProfileStateService,
    private environmentService?: EnvironmentService,
  ) {}

  /**
   * Observable that contains the list of ciphers that have been archived. Includes restricted
   * (PAM-gated) ciphers, which the user can archive and must still find in the archive.
   */
  archivedCiphers$(userId: UserId): Observable<CipherViewLike[]> {
    return this.cipherService.cipherListViewsIncludingRestricted$(userId).pipe(
      filter((cipher) => cipher != null),
      map((ciphers) =>
        ciphers.filter(
          (cipher) =>
            CipherViewLikeUtils.isArchived(cipher) && !CipherViewLikeUtils.isDeleted(cipher),
        ),
      ),
    );
  }

  /**
   * User can archive items if:
   * User has premium from any source (personal or organization), or the account
   * belongs to the JustVault deployment where archiving is included.
   */
  userCanArchive$(userId: UserId): Observable<boolean> {
    const deploymentIncludesArchive$ = this.environmentService
      ? this.environmentService.getEnvironment$(userId).pipe(map(isJustVaultEnvironment))
      : of(false);

    return combineLatest([this.userHasPremium$(userId), deploymentIncludesArchive$]).pipe(
      map(([hasPremium, deploymentIncludesArchive]) => hasPremium || deploymentIncludesArchive),
      shareReplay({ refCount: true, bufferSize: 1 }),
    );
  }

  /** Returns true when the user has premium from any means. */
  userHasPremium$(userId: UserId): Observable<boolean> {
    return this.billingAccountProfileStateService
      .hasPremiumFromAnySource$(userId)
      .pipe(shareReplay({ refCount: true, bufferSize: 1 }));
  }

  /** Returns true when the user has previously archived ciphers but lost their premium membership. */
  showSubscriptionEndedMessaging$(userId: UserId): Observable<boolean> {
    return combineLatest([this.archivedCiphers$(userId), this.userCanArchive$(userId)]).pipe(
      map(([archivedCiphers, canArchive]) => archivedCiphers.length > 0 && !canArchive),
      shareReplay({ refCount: true, bufferSize: 1 }),
    );
  }

  async archiveWithServer(ids: CipherId | CipherId[], userId: UserId): Promise<CipherData> {
    const request = new CipherBulkArchiveRequest(Array.isArray(ids) ? ids : [ids]);
    const r = await this.apiService.send("PUT", "/ciphers/archive", request, true, true);
    const response = new ListResponse(r, CipherResponse);

    const currentCiphers = await firstValueFrom(this.cipherService.ciphers$(userId));
    const responseDataArray = response.data.map(
      (cipher) => new CipherData(cipher, currentCiphers[cipher.id as CipherId]?.collectionIds),
    );

    await this.cipherService.upsert(responseDataArray, userId);
    return responseDataArray[0];
  }

  async unarchiveWithServer(ids: CipherId | CipherId[], userId: UserId): Promise<CipherData> {
    const request = new CipherBulkUnarchiveRequest(Array.isArray(ids) ? ids : [ids]);
    const r = await this.apiService.send("PUT", "/ciphers/unarchive", request, true, true);
    const response = new ListResponse(r, CipherResponse);

    const currentCiphers = await firstValueFrom(this.cipherService.ciphers$(userId));
    const responseDataArray = response.data.map(
      (cipher) => new CipherData(cipher, currentCiphers[cipher.id as CipherId]?.collectionIds),
    );

    await this.cipherService.upsert(responseDataArray, userId);
    return responseDataArray[0];
  }
}
