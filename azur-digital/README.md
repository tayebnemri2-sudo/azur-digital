# Azur Digital — site vitrine....

Site one-page : accueil (ardoise azur), Services, Démonstrations, Méthode, À propos, Contact, pied de page.
Pages annexes : `mentions-legales.html`, `confidentialite.html`.

## Lancer en local

Dans un terminal, depuis ce dossier :

```
python -m http.server 8001
```

Puis ouvrir http://localhost:8001 (internet nécessaire pour GSAP ; les polices sont dans `assets/fonts`).

## À remplacer

| Fichier | Format conseillé |
| --- | --- |
| `assets/img/og-image.jpg` | 1200×630, image de partage (image d'attente actuellement) |
| Photo « À propos » | `assets/img/tayeb-800.webp`, 800×1000, portrait : déposez simplement le fichier, il s'affiche tout seul dans son cadre |
| `assets/img/maison-azur-apercu-*.webp` | photo de la démo Maison Azur (Bas van den Eijkhof, Unsplash) ; peut être remplacée par une capture d'écran 1600×1000 |

Les images `assets/img/showreel-poster-*.webp` ne servent plus (l'accueil vidéo a été remplacé par l'ardoise) : vous pouvez les supprimer.

## Avant la mise en ligne

- Infos encore absentes du site (retirées en attendant, obligatoires dans les mentions légales) : SIRET, adresse complète, mention TVA, hébergeur. À ajouter aussi quand vous les aurez : Instagram, photo « À propos », votre parcours.
- Formulaire de contact : sans service d'envoi, il ouvre la messagerie du visiteur avec le message prêt, adressé à tayebnemri.pro@gmail.com. Pour un envoi direct, coller l'URL Formspree/Netlify Forms dans `data-endpoint=""`.
- Démo Maison Azur en ligne : https://tayebnemri2-sudo.github.io/maison-azur/ (dépôt GitHub tayebnemri2-sudo/maison-azur). Pour la mettre à jour : `git add -A`, `git commit -m "…"`, `git push` depuis le dossier maison-azur.

- Remplacer `azur-digital.example` par le vrai domaine.
