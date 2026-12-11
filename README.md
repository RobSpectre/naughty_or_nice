# Naughty or Nice

Santa’s illustrated Christmas party register includes 45,034 fictional guest names. Nine personal guest cards are also available through name search.

## Take it to the party

Copy `Santa-list.html` to your tablet and open it in a browser that supports local HTML and JavaScript. The file includes the artwork, fonts, names, and search. It works offline.

If your tablet opens HTML in a file preview, use the Wi-Fi option. Connect your computer and tablet to the same network. From this folder on the computer, run the following command, substituting the computer’s Wi-Fi IP address for the example.

```sh
python3 serve.py --bind 192.168.1.25
```

Open the printed address in Safari or Chrome on the tablet. Leave the register tab open for the party. Once loaded, searching and scrolling work if the connection drops. Refreshing the page requires the connection again. The server serves only the register. Press Ctrl+C to stop it.

## Using the register

Swipe down to load more names, or type the beginning of a first name, surname, or both in either order. The Nice and Naughty filters work with the search. Tap a guest to show their card. Apache and Pixie receive their Nice stamp as soon as their card opens. For the other personal cards, tap through three nice notes followed by three naughty notes. Tap the card once more to start the pause. Santa’s verdict stamp lands with a flurry of snow. Close the card to return to the same place.

## Development

Open `index.html` in a browser. Edit `app.js`, `style.css`, or the local assets, then run `python3 build.py` to rebuild the standalone edition. No package installation is required.

The Santa illustration was generated for this register. Cormorant Garamond is bundled under the SIL Open Font License in `assets/FONT-LICENSE.txt`.
