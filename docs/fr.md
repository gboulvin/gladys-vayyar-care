# Vayyar Care

Détection de chute sans caméra avec les capteurs radar Vayyar Care.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes, cherchez **Vayyar Care** et cliquez sur **Installer**.

## Configuration

Ouvrez l'onglet **Configuration** et saisissez l'e-mail et le mot de passe de votre compte Vayyar Care. L'adresse de l'API cloud et l'intervalle de rafraîchissement (une minute minimum) peuvent rester par défaut. **Tester la connexion** vérifie vos identifiants.

## Utilisation

Chaque capteur du compte devient un appareil avec une **alerte de chute**, un état de **présence** et un niveau de **batterie**. L'intégration passe uniquement par le cloud Vayyar : aucune connexion locale n'est utilisée.

## Scènes et tableaux de bord

- Déclencheurs : **Chute détectée** (une fois par alerte) et **Capteur hors ligne**, filtrables par capteur, avec la pièce comme variable.
- Action : **Rafraîchir les capteurs**, qui renvoie le nombre de capteurs, si une alerte de chute est active et le nombre de capteurs hors ligne.
- Widget : **État des capteurs** affiche chaque capteur (chute, hors ligne, tout va bien) avec un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-vayyar-care/issues). Ce n'est pas un dispositif médical : ne vous y fiez jamais seul pour la sécurité d'une personne.
