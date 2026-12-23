# Publier BacUp sur l'App Store

> **Règle : à chaque publication, nouvelle version.** Avant tout build pour
> l'App Store, monte `version` dans `app.json` (1.0.0 → 1.0.1 …). Une version
> déjà en vente ou déjà envoyée à Apple est refusée. `npm run check-version`
> le vérifie, et le build iOS production s'arrête s'il manque.

Ce qui est prêt dans le code, ce qui bloque encore la revue d'Apple, la fiche
App Store (FR + AR), les réponses « confidentialité » et les étapes qui te
reviennent. Complète `BUILD.md` (build EAS).

## 1. Ce qui bloque la revue (à régler avant d'envoyer)

1. **Achat des crédits (règle 3.1.1) : décidé le 14 déc 2026, pas d'achat sur
   iPhone.** Dans l'app iOS, il n'y a plus d'onglet Recharger, ni prix, ni
   moyen de paiement, ni bouton ou message qui invite à acheter : l'élève voit
   seulement son solde (`lib/storePolicy.ts`, `CAN_BUY_CREDITS`). Android et le
   site gardent la recharge. Les crédits s'obtiennent hors de l'app (site,
   crédits de bienvenue, parrainage). Risque restant : la règle 3.1.3(b) demande
   en principe que des crédits achetés ailleurs soient aussi achetables dans
   l'app ; si Apple le reproche, la réponse sera l'achat intégré Apple.
2. **Suppression du compte (règle 5.1.1(v)).** Ajoutée dans l'onglet Compte
   (`components/DeleteAccountCard.tsx`). Elle appelle `POST /api/auth/me/delete`
   d'auth-api (patch prêt : `auth-api-suppression-compte.patch`). **Ce point
   doit être déployé sur le serveur avant l'envoi à Apple.**
3. **Politique de confidentialité.** Page `/confidentialite` (FR + AR) ajoutée
   au site sur la branche `release/web-bacup`. Une fois en ligne, son adresse
   va dans App Store Connect (URL de confidentialité) ; l'adresse du site peut
   servir d'URL d'assistance.
4. **Compte de démonstration (règle 2.1).** L'inscription passe par WhatsApp,
   donc Apple a besoin d'un compte prêt à l'emploi, avec des crédits :
   `scripts/create-review-account.mjs` le crée (voir l'en-tête du script).
   Si l'équipe de revue teste « Supprimer mon compte », recrée-le avant le
   prochain envoi.

## 2. Ce qui est réglé dans le code (branche `release/ios-bacup`)

`app.config.js` ajoute, par-dessus `app.json` (nom, icônes, couleurs inchangés) :

- plus de demande de micro (l'app ne fait que des photos) ;
- `ITSAppUsesNonExemptEncryption = false` : plus de question d'export à chaque build ;
- manifeste de confidentialité (API « required reason » de React Native) ;
- textes de permission caméra/photos en **français et en arabe** (`locales/`) ;
- **iPhone seulement** (`supportsTablet: false`) : pas de captures iPad à
  fournir ; l'app tourne quand même sur iPad en mode iPhone ;
- `runtimeVersion` (politique `appVersion`) et URL des mises à jour OTA, calculée
  dès que `extra.eas.projectId` est dans `app.json`.

`eas.json` : plus de valeurs `REPLACE_WITH_…` ; `eas submit` demandera l'app
App Store Connect au premier envoi (ou la créera).

## 3. Fiche App Store

Catégorie principale : **Éducation**. Prix : gratuit. Langue principale :
français ; localisation arabe en plus.

### Français

- **Nom** : BacUp
- **Sous-titre** (30 max) : Maths du bac, pas à pas
- **Texte promotionnel** (170 max) : Bloqué sur un exercice de maths ? Prends-le en photo : BacUp te donne un indice, puis la correction, étape par étape. Annales du bac C et D incluses.
- **Mots-clés** (100 max) : `bac,maths,mathématiques,mauritanie,correction,exercice,annales,série C,série D,indice,باك,رياضيات`
- **Description** :

> BacUp aide les élèves de terminale C et D à préparer le bac de maths en Mauritanie.
>
> Bloqué sur un exercice ? Prends-le en photo ou recopie-le. BacUp te donne d'abord un indice pour avancer seul, puis, si tu veux, la correction complète, étape par étape, avec les formules bien écrites.
>
> • Photo ou texte : envoie l'exercice comme tu préfères.
> • Indices progressifs : tu choisis jusqu'où tu veux être aidé.
> • Correction détaillée de ta copie, question par question.
> • Annales du bac C et D avec leurs corrections.
> • Historique de tes exercices sur ton téléphone.
> • En français et en arabe.
>
> Chaque correction ou photo utilise 1 crédit. Invite tes amis avec ton code de parrainage pour gagner des crédits.

### العربية

- **الاسم** : BacUp
- **العنوان الفرعي** : رياضيات الباك خطوة بخطوة
- **النص الترويجي** : عالق في تمرين رياضيات ؟ صوّره، ويعطيك BacUp تلميحا ثم التصحيح خطوة بخطوة. مع حوليات الباك للشعبتين C و D.
- **الكلمات المفتاحية** : `باكالوريا,رياضيات,تمارين,تصحيح,موريتانيا,شعبة,مراجعة,حلول,bac,maths,annales,correction`
- **الوصف** :

> يساعد BacUp تلاميذ السنة النهائية في شعبتي C و D على التحضير لامتحان الرياضيات في الباكالوريا الموريتانية.
>
> عالق في تمرين ؟ صوّره أو اكتبه. يعطيك BacUp أولا تلميحا لتتقدم بنفسك، ثم إن أردت التصحيح الكامل خطوة بخطوة مع كتابة واضحة للصيغ.
>
> • صورة أو نص : أرسل التمرين كما تريد.
> • تلميحات متدرجة : أنت تختار مقدار المساعدة.
> • تصحيح مفصل لورقتك سؤالا بسؤال.
> • حوليات الباك للشعبتين C و D مع التصحيح.
> • أرشيف تمارينك على هاتفك.
> • بالفرنسية والعربية.
>
> كل تصحيح أو صورة يستعمل رصيدا واحدا. ادعُ أصدقاءك برمز الإحالة لتربح رصيدا.

### Captures d'écran

Au moins 3 captures iPhone 6,9 pouces (1320 × 2868 ou 1290 × 2796), prises
sur la build TestFlight ou le simulateur : accueil avec un exercice photographié,
un indice, une correction, les annales. Le kit de marque est dans
`branding/bacup/` du dossier du projet.

### Classification par âge

Pas de violence, de jeux d'argent, de contenu adulte, de messagerie entre
utilisateurs ni de navigateur web libre : réponses « Aucun » / « Non » partout,
ce qui donne la classe la plus basse. Si le questionnaire demande si l'app
génère du contenu avec de l'IA, réponds oui (corrections et indices).

## 4. Confidentialité dans App Store Connect (« étiquette »)

Suivi publicitaire : **non** (pas de pub, pas d'analytics). Données
collectées, toutes **liées à l'identité** et utilisées pour
**le fonctionnement de l'app** uniquement :

| Catégorie Apple | Donnée | Pourquoi |
| --- | --- | --- |
| Coordonnées | Numéro de téléphone (WhatsApp) | identifiant de connexion, contact |
| Coordonnées | Adresse e-mail | compte (si renseignée) |
| Identifiants | ID utilisateur | compte, crédits |
| Contenu utilisateur | Photos | photos d'exercices |
| Contenu utilisateur | Autre contenu | exercices et questions tapés |
| Autres données | Numéro NNI | demandé à l'inscription sur le site |

Non collecté : localisation, contacts, données de santé, diagnostics,
données d'usage, publicité.

## 5. Politique de confidentialité (publiée sur le site : `/confidentialite`)

> **BacUp : politique de confidentialité**
>
> BacUp est édité par [nom de l'éditeur], [adresse ou ville], contact : [e-mail ou WhatsApp].
>
> **Données collectées.** Ton numéro WhatsApp, ton e-mail s'il est renseigné, ton numéro NNI, ta série (C ou D), ton solde de crédits, tes demandes de recharge et leurs captures, et les exercices (photos ou texte) que tu envoies pour obtenir un indice ou une correction.
>
> **Utilisation.** Uniquement pour faire fonctionner le service : ton compte, tes crédits, les corrections et le parrainage. Pas de publicité, pas de revente, pas de suivi entre applications.
>
> **Traitement des exercices.** Les exercices envoyés sont analysés par un service d'intelligence artificielle de [nom du fournisseur] pour produire indices et corrections.
>
> **Conservation.** Tant que ton compte existe. L'historique des exercices reste sur ton téléphone.
>
> **Suppression.** Dans l'app : Compte › Supprimer mon compte. Ton compte, tes crédits, tes recharges et leurs captures sont effacés.
>
> **Contact.** [e-mail ou WhatsApp].

Les passages entre crochets sont à compléter par toi.

## 6. Notes pour l'équipe de revue (en anglais, à coller dans App Store Connect)

> BacUp is a maths homework helper for Mauritanian baccalaureate students (French and Arabic).
>
> Accounts are created by our team after a student requests one on WhatsApp, so there is no in-app sign-up. Please use this demo account, which already has credits:
> Phone: [numéro du compte démo]
> Password: [mot de passe]
>
> Credits: each correction or photo uses 1 credit. The iOS app sells nothing and contains no purchase flow, price or link to buy. Students receive welcome credits and referral credits, and can get credits outside the app. The demo account already has credits.
>
> To test: on the Home tab, take a photo of a maths exercise (or type it), then ask for a hint or a correction. Past bac exams are in the Annales tab. Account deletion: Compte tab › "Supprimer mon compte".
>
> The camera and photo library are used only to send a picture of an exercise.

## 7. Étapes qui te reviennent

1. Confirmer l'identifiant de l'app (bundle ID) : `com.debloquemoi.app`.
2. Vérifier que l'adhésion Apple Developer Program du compte est active
   (99 $ par an).
3. Déployer la suppression de compte sur auth-api.
4. Fusionner `release/web-bacup` dans `main` (avec `AUTH_JWT_SECRET` dans
   `.env.local` du site) et déployer : la page de confidentialité est alors en ligne.
5. Créer le compte de démonstration avec `scripts/create-review-account.mjs`.
6. Fusionner `release/ios-bacup` dans `mobile`.
7. `npm install -g eas-cli`, puis `eas login` et `eas init`. `eas init` ne peut
   pas écrire dans `app.config.js` : copie l'identifiant qu'il affiche dans
   `app.json` sous `"extra": { "eas": { "projectId": "…" } }`.
8. `eas build -p ios --profile production` : EAS te demande ton Apple ID et crée
   certificats et profils.
9. `eas submit -p ios --latest` : la build arrive dans TestFlight. Teste-la sur
   ton iPhone.
10. Dans App Store Connect : fiche, captures, étiquette de confidentialité,
    classification par âge, URL de confidentialité, notes et compte démo,
    disponibilité (pays), puis « Soumettre pour vérification ».

## 8. Version 1.0.3 (23 déc. 2026)

Version : 1.0.3 dans `app.json`. Le numéro de build et le versionCode
Android montent tout seuls (EAS). Dans App Store Connect, crée la version
1.0.3 et joins-y la nouvelle build.

« Nouveautés de cette version » :

> Nouveau : la physique-chimie et la SVT. Photographie un exercice : BacUp reconnaît la matière et le corrige. La Bibliothèque a maintenant des cours en PDF de maths, de physique-chimie et de SVT, un par chapitre. Les annales et les PDF déjà ouverts restent lisibles sans connexion, et tu peux photographier plusieurs exercices puis choisir lequel corriger.

> جديد : الفيزياء والكيمياء وعلوم الحياة والأرض. صوّر تمرينا : يتعرّف BacUp على المادة ويصححه. وفي المكتبة الآن دروس PDF في الرياضيات والفيزياء والكيمياء وعلوم الحياة والأرض، درس لكل فصل. الحوليات وملفات PDF التي فتحتها تبقى مقروءة دون اتصال، ويمكنك تصوير عدة تمارين ثم اختيار التمرين الذي تريد تصحيحه.

La description de la fiche parle encore seulement des maths : ajoute la
physique-chimie et la SVT si tu veux qu'elle suive (Apple accepte une
description qui décrit ce que l'équipe de revue voit).
