#!/bin/bash

REPO_URL="https://github.com/meodai/color-names.git"
FILE_PATH="src/colornames.csv"
TEMP_DIR="color_names_repo"
LOCAL_OUTPUT="./colornames.csv"

# Check if argument is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <target_line_count>"
    exit 1
fi

TARGET=$1
THRESHOLD=$((TARGET + 1))
LATEST_MATCH_TAG=""

git clone -q $REPO_URL $TEMP_DIR
cd $TEMP_DIR || exit

TAGS=$(git tag -l | grep -E '^v(1[0-3]|14)\.' | sort -V)

for tag in $TAGS; do
    git checkout -q "$tag"
    
    if [[ -f "$FILE_PATH" ]]; then
        LINE_COUNT=$(wc -l < "$FILE_PATH")
        echo "Tag: $tag - Lines: $LINE_COUNT"
        
        if [[ "$LINE_COUNT" -eq "$THRESHOLD" ]]; then
            echo "Match found: Tag $tag has $LINE_COUNT lines (Target $TARGET + 1)"
            LATEST_MATCH_TAG=$tag
        fi
    fi
done

# If a match was found, overwrite the local file with the content from the latest matching tag
if [ -n "$LATEST_MATCH_TAG" ]; then
    git checkout -q "$LATEST_MATCH_TAG"
    cp "$FILE_PATH" "../$LOCAL_OUTPUT"
    echo "Successfully wrote content from $LATEST_MATCH_TAG to $LOCAL_OUTPUT"
fi

cd ..
rm -rf $TEMP_DIR