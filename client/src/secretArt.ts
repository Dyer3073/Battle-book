// Secret-card art, keyed by card id. This module is the ONLY
// importer of the secret art: the set gallery (legendsCards.ts)
// never pictures a secret, and the surfaces that import this —
// the Digital Binder and the pack-opening experience — render a
// secret's art only for a member who has pulled that secret.

import imgSecretFront from "./assets/outpost/cards/secret-devil-duck-front.webp";
import imgSecretBack from "./assets/outpost/cards/secret-devil-duck-back.webp";
import imgSecretWilliamPerkinsFront from "./assets/outpost/cards/secret-william-perkins-front.webp";
import imgSecretWilliamPerkinsBack from "./assets/outpost/cards/secret-william-perkins-back.webp";
import imgSecretHashmarkJohnsonFront from "./assets/outpost/cards/secret-hashmark-johnson-front.webp";
import imgSecretHashmarkJohnsonBack from "./assets/outpost/cards/secret-hashmark-johnson-back.webp";
import imgSecretGuyGabaldonFront from "./assets/outpost/cards/secret-guy-gabaldon-front.webp";
import imgSecretGuyGabaldonBack from "./assets/outpost/cards/secret-guy-gabaldon-back.webp";
import imgSecretChuckMawhinneyFront from "./assets/outpost/cards/secret-chuck-mawhinney-front.webp";
import imgSecretChuckMawhinneyBack from "./assets/outpost/cards/secret-chuck-mawhinney-back.webp";
import imgSecretFirstFlagSuribachiFront from "./assets/outpost/cards/secret-first-flag-suribachi-front.webp";
import imgSecretFirstFlagSuribachiBack from "./assets/outpost/cards/secret-first-flag-suribachi-back.webp";
import imgSecretGhostArmyFront from "./assets/outpost/cards/secret-ghost-army-front.webp";
import imgSecretGhostArmyBack from "./assets/outpost/cards/secret-ghost-army-back.webp";
import imgSecretTiborRubinFront from "./assets/outpost/cards/secret-tibor-rubin-front.webp";
import imgSecretTiborRubinBack from "./assets/outpost/cards/secret-tibor-rubin-back.webp";
import imgSecretRitchieBoysFront from "./assets/outpost/cards/secret-ritchie-boys-front.webp";
import imgSecretRitchieBoysBack from "./assets/outpost/cards/secret-ritchie-boys-back.webp";
import imgSecretRubyBradleyFront from "./assets/outpost/cards/secret-ruby-bradley-front.webp";
import imgSecretRubyBradleyBack from "./assets/outpost/cards/secret-ruby-bradley-back.webp";
import imgSecretEddieSlovikFront from "./assets/outpost/cards/secret-eddie-slovik-front.webp";
import imgSecretEddieSlovikBack from "./assets/outpost/cards/secret-eddie-slovik-back.webp";
import imgSecretUssIndianapolisFront from "./assets/outpost/cards/secret-uss-indianapolis-front.webp";
import imgSecretUssIndianapolisBack from "./assets/outpost/cards/secret-uss-indianapolis-back.webp";
import imgSecretErnestEvansFront from "./assets/outpost/cards/secret-ernest-evans-front.webp";
import imgSecretErnestEvansBack from "./assets/outpost/cards/secret-ernest-evans-back.webp";
import imgSecretGoldenThirteenFront from "./assets/outpost/cards/secret-golden-thirteen-front.webp";
import imgSecretGoldenThirteenBack from "./assets/outpost/cards/secret-golden-thirteen-back.webp";
import imgSecretUssBarbFront from "./assets/outpost/cards/secret-uss-barb-front.webp";
import imgSecretUssBarbBack from "./assets/outpost/cards/secret-uss-barb-back.webp";
import imgSecretHopperMothFront from "./assets/outpost/cards/secret-hopper-moth-front.webp";
import imgSecretHopperMothBack from "./assets/outpost/cards/secret-hopper-moth-back.webp";
import imgSecretLanceSijanFront from "./assets/outpost/cards/secret-lance-sijan-front.webp";
import imgSecretLanceSijanBack from "./assets/outpost/cards/secret-lance-sijan-back.webp";
import imgSecretBat21Front from "./assets/outpost/cards/secret-bat-21-front.webp";
import imgSecretBat21Back from "./assets/outpost/cards/secret-bat-21-back.webp";
import imgSecretOperationBoloFront from "./assets/outpost/cards/secret-operation-bolo-front.webp";
import imgSecretOperationBoloBack from "./assets/outpost/cards/secret-operation-bolo-back.webp";
import imgSecretProjectCoronaFront from "./assets/outpost/cards/secret-project-corona-front.webp";
import imgSecretProjectCoronaBack from "./assets/outpost/cards/secret-project-corona-back.webp";
import imgSecretStevenBennettFront from "./assets/outpost/cards/secret-steven-bennett-front.webp";
import imgSecretStevenBennettBack from "./assets/outpost/cards/secret-steven-bennett-back.webp";
import imgSecretProjectWestFordFront from "./assets/outpost/cards/secret-project-west-ford-front.webp";
import imgSecretProjectWestFordBack from "./assets/outpost/cards/secret-project-west-ford-back.webp";
import imgSecretVelaIncidentFront from "./assets/outpost/cards/secret-vela-incident-front.webp";
import imgSecretVelaIncidentBack from "./assets/outpost/cards/secret-vela-incident-back.webp";
import imgSecretGpsPublicDayFront from "./assets/outpost/cards/secret-gps-public-day-front.webp";
import imgSecretGpsPublicDayBack from "./assets/outpost/cards/secret-gps-public-day-back.webp";
import imgSecretX37BSecretMissionsFront from "./assets/outpost/cards/secret-x37b-secret-missions-front.webp";
import imgSecretX37BSecretMissionsBack from "./assets/outpost/cards/secret-x37b-secret-missions-back.webp";
import imgSecretStarfishPrimeFront from "./assets/outpost/cards/secret-starfish-prime-front.webp";
import imgSecretStarfishPrimeBack from "./assets/outpost/cards/secret-starfish-prime-back.webp";
import imgSecretOverlandReliefFront from "./assets/outpost/cards/secret-overland-relief-front.webp";
import imgSecretOverlandReliefBack from "./assets/outpost/cards/secret-overland-relief-back.webp";
import imgSecretMarcusHannaFront from "./assets/outpost/cards/secret-marcus-hanna-front.webp";
import imgSecretMarcusHannaBack from "./assets/outpost/cards/secret-marcus-hanna-back.webp";
import imgSecretJohnCullenFront from "./assets/outpost/cards/secret-john-cullen-front.webp";
import imgSecretJohnCullenBack from "./assets/outpost/cards/secret-john-cullen-back.webp";
import imgSecretUscgcTaneyFront from "./assets/outpost/cards/secret-uscgc-taney-front.webp";
import imgSecretUscgcTaneyBack from "./assets/outpost/cards/secret-uscgc-taney-back.webp";
import imgSecretUscgcTamaroaFront from "./assets/outpost/cards/secret-uscgc-tamaroa-front.webp";
import imgSecretUscgcTamaroaBack from "./assets/outpost/cards/secret-uscgc-tamaroa-back.webp";

/** Secret-card art, keyed by card id. Imported here — not by
 * legendsCards.ts — so the set gallery never pictures a secret;
 * the binder renders a secret's art only for a member who pulled
 * that secret. */
export const SECRET_ART: Record<string, { front: string; back: string }> = {
  "secret-devil-duck": { front: imgSecretFront, back: imgSecretBack },
  "secret-william-perkins": { front: imgSecretWilliamPerkinsFront, back: imgSecretWilliamPerkinsBack },
  "secret-hashmark-johnson": { front: imgSecretHashmarkJohnsonFront, back: imgSecretHashmarkJohnsonBack },
  "secret-guy-gabaldon": { front: imgSecretGuyGabaldonFront, back: imgSecretGuyGabaldonBack },
  "secret-chuck-mawhinney": { front: imgSecretChuckMawhinneyFront, back: imgSecretChuckMawhinneyBack },
  "secret-first-flag-suribachi": { front: imgSecretFirstFlagSuribachiFront, back: imgSecretFirstFlagSuribachiBack },
  "secret-ghost-army": { front: imgSecretGhostArmyFront, back: imgSecretGhostArmyBack },
  "secret-tibor-rubin": { front: imgSecretTiborRubinFront, back: imgSecretTiborRubinBack },
  "secret-ritchie-boys": { front: imgSecretRitchieBoysFront, back: imgSecretRitchieBoysBack },
  "secret-ruby-bradley": { front: imgSecretRubyBradleyFront, back: imgSecretRubyBradleyBack },
  "secret-eddie-slovik": { front: imgSecretEddieSlovikFront, back: imgSecretEddieSlovikBack },
  "secret-uss-indianapolis": { front: imgSecretUssIndianapolisFront, back: imgSecretUssIndianapolisBack },
  "secret-ernest-evans": { front: imgSecretErnestEvansFront, back: imgSecretErnestEvansBack },
  "secret-golden-thirteen": { front: imgSecretGoldenThirteenFront, back: imgSecretGoldenThirteenBack },
  "secret-uss-barb": { front: imgSecretUssBarbFront, back: imgSecretUssBarbBack },
  "secret-hopper-moth": { front: imgSecretHopperMothFront, back: imgSecretHopperMothBack },
  "secret-lance-sijan": { front: imgSecretLanceSijanFront, back: imgSecretLanceSijanBack },
  "secret-bat-21": { front: imgSecretBat21Front, back: imgSecretBat21Back },
  "secret-operation-bolo": { front: imgSecretOperationBoloFront, back: imgSecretOperationBoloBack },
  "secret-project-corona": { front: imgSecretProjectCoronaFront, back: imgSecretProjectCoronaBack },
  "secret-steven-bennett": { front: imgSecretStevenBennettFront, back: imgSecretStevenBennettBack },
  "secret-project-west-ford": { front: imgSecretProjectWestFordFront, back: imgSecretProjectWestFordBack },
  "secret-vela-incident": { front: imgSecretVelaIncidentFront, back: imgSecretVelaIncidentBack },
  "secret-gps-public-day": { front: imgSecretGpsPublicDayFront, back: imgSecretGpsPublicDayBack },
  "secret-x37b-secret-missions": { front: imgSecretX37BSecretMissionsFront, back: imgSecretX37BSecretMissionsBack },
  "secret-starfish-prime": { front: imgSecretStarfishPrimeFront, back: imgSecretStarfishPrimeBack },
  "secret-overland-relief": { front: imgSecretOverlandReliefFront, back: imgSecretOverlandReliefBack },
  "secret-marcus-hanna": { front: imgSecretMarcusHannaFront, back: imgSecretMarcusHannaBack },
  "secret-john-cullen": { front: imgSecretJohnCullenFront, back: imgSecretJohnCullenBack },
  "secret-uscgc-taney": { front: imgSecretUscgcTaneyFront, back: imgSecretUscgcTaneyBack },
  "secret-uscgc-tamaroa": { front: imgSecretUscgcTamaroaFront, back: imgSecretUscgcTamaroaBack },
};
