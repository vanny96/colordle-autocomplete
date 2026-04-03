# Colordle Autocomplete

Adds Autocomplete dropdown when typing a color, helping the user find new colors without needing to resort to a different website.

## Guide

1. Clone the repo
2. (Load unpacked extension)[https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked]

## Update color list

1. Open https://colordle.ryantanen.com/
2. Open in the sources /static/node_modules/color-name-list/dist/colornames.esm.js and count the amount of elements in the list
3. Run `find_and_apply_tag.sh` with that number