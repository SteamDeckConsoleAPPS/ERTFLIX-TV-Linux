# ERTFLIX TV για Linux

Η αυθεντική τηλεοπτική διεπαφή του ERTFLIX με Linux playback host και πλοήγηση κονσόλας.

**Λειτουργικό playback preview.** Επιβεβαιώθηκαν εικόνα και ήχος στα *Θάλασσες μας Χώρισαν* και *Τζαμάικα*. Ο ελεγμένος research host παρέδωσε **1920×1080 AVC/AAC**, ενώ ο portable κώδικας περιλαμβάνει το runtime και την πολιτική delivery της υλοποίησης.

[English](README.md) · [Όλα τα apps](https://github.com/SteamDeckConsoleAPPS) · [Releases](https://github.com/SteamDeckConsoleAPPS/ERTFLIX-TV-Linux/releases)

<!-- release-status:start -->
**AppImage:** [Λήψη 0.1.0-preview.2](https://github.com/SteamDeckConsoleAPPS/ERTFLIX-TV-Linux/releases/tag/v0.1.0-preview.2) για Linux x86_64. Το release περιλαμβάνει το αρχείο, τις πληροφορίες build, το υλικό πηγών του runtime και SHA-256 checksums. Οι έλεγχοι πακέτου ολοκληρώθηκαν· η αναπαραγωγή σε πραγματικό Steam Deck παραμένει χωριστή δοκιμή.
<!-- release-status:end -->

## Δυνατότητες

- Αυθεντικό απομακρυσμένο TV UI και κατάλογος, με ενημερώσεις από την υπηρεσία.
- Αρχικός HTML5/Shaka player με καταγεγραμμένο content-security runtime.
- Δρομολόγηση delivery pool και ελεγχόμενα redirects, χωρίς εξαιρέσεις server ανά ταινία.
- Πληκτρολόγιο, ποντίκι και standard χειριστήριο· αίτημα fullscreen στο Steam Gaming Mode.
- Ιδιωτικό προφίλ, renderer sandbox και διαγνωστικά χωρίς signed media query τιμές.

## Εικόνες εφαρμογής

<table>
<tr><td width="50%"><img src="docs/screenshots/ertflix-tv-home.png" alt="Αυθεντική αρχική ERTFLIX TV." width="480" /><br />Αυθεντική αρχική ERTFLIX TV.</td><td width="50%"><img src="docs/screenshots/ertflix-tv-details.png" alt="Λεπτομέρειες σειράς και χειρισμός επεισοδίων." width="480" /><br />Λεπτομέρειες σειράς και χειρισμός επεισοδίων.</td></tr>
<tr><td width="50%"><img src="docs/screenshots/ertflix-tv-catalog.png" alt="Πλοήγηση καταλόγου με επιλεγμένη την Τζαμάικα." width="480" /><br />Πλοήγηση καταλόγου με επιλεγμένη την Τζαμάικα.</td><td width="50%"><img src="docs/screenshots/ertflix-tv-player.png" alt="Αυθεντικός χειρισμός player σε δοκιμή αναπαραγωγής." width="480" /><br />Αυθεντικός χειρισμός player σε δοκιμή αναπαραγωγής.</td></tr>
</table>

## Δοκιμή σε Steam Deck / Linux

Κατέβασε το AppImage από τα Releases όταν υπάρχει ελεγμένο asset, κάνε το εκτελέσιμο και άνοιξέ το πρώτα στο Desktop Mode. Πρόσθεσέ το στο Steam ως native Linux non-Steam game, **χωρίς Proton**. Ακολούθησε τις κανονικές οθόνες σύνδεσης της υπηρεσίας. Για το πρώτο setup χρειάζεται internet· ορισμένα playback runtimes ζητούν μία επανεκκίνηση.

Αν δεν υπάρχει FUSE, το `--appimage-extract-and-run` είναι η εναλλακτική των AppImages που το υποστηρίζουν. Κράτησε ενεργό το sandbox. Η φυσική δοκιμή κάθε app/έκδοσης/handheld παραμένει ξεχωριστή από την επιβεβαίωση λειτουργίας σε development PC.

## Χειρισμός

D-pad / αριστερός μοχλός → βελάκια · A → Enter · B → πίσω όπου υποστηρίζεται · F11 → fullscreen. Η συμπεριφορά φυσικού χειριστηρίου εξαρτάται από app και build.

## Έλεγχοι και όρια

Οι καταγεγραμμένες δοκιμές δεν επιβεβαιώνουν κάθε τίτλο, live κανάλι, ρύθμιση υποτίτλων ή προστατευμένη μορφή. Καθαρή εγκατάσταση πακέτου, πολύωρη χρήση και χειρισμός σε φυσικό Steam Deck χρειάζονται ακόμη έλεγχο.

[Findings](docs/FINDINGS.md) · [Playback evidence](research/playback-2026-12-03.json)

<details>
<summary>Ανάπτυξη από τον πηγαίο κώδικα</summary>

Χρειάζονται Node.js 22.12+, npm, Git και οι desktop βιβλιοθήκες του Electron.

```sh
npm ci
npm test
npm run check
npm start
npm start -- --fullscreen
```

Το καταγεγραμμένο runtime αρχικοποιεί κανονικά το native playback component· η πρώτη καταχώριση μπορεί να ζητήσει μία επανεκκίνηση διεργασίας. Ο host δεν αλλάζει system sandbox permissions.

</details>

## Credits και άδεια

Ο host, τα εργαλεία και η τεκμηρίωση διατίθενται με [MIT license](LICENSE). Το ERTFLIX, η απομακρυσμένη διεπαφή και το περιεχόμενο ανήκουν στους αντίστοιχους δικαιούχους. Πρόκειται για ανεξάρτητο project διαλειτουργικότητας, όχι για επίσημη εφαρμογή της ΕΡΤ.
