#!/usr/bin/env bash
# RLS lock check — Chapter 9. The only RLS check worth fully trusting: behave like an
# attacker for thirty seconds. It hits your table with nothing but the publishable key
# and the URL, exactly the request the whole internet can make.
#
# Every row this returns is a row the entire internet can read. If RLS is doing its job,
# an unauthenticated request returns []. This needs YOUR live Supabase project; it does
# not run offline. Pass your own values, or set them below. It prints what the DB
# returns and never guesses.
#
# usage:
#   bash rls-curl-check.sh https://YOUR_PROJECT.supabase.co YOUR_PUBLISHABLE_KEY
#   bash rls-curl-check.sh https://YOUR_PROJECT.supabase.co YOUR_PUBLISHABLE_KEY bookings

url="${1:-https://YOUR_PROJECT.supabase.co}"
key="${2:-YOUR_PUBLISHABLE_KEY}"
table="${3:-bookings}"

if [ "$url" = "https://YOUR_PROJECT.supabase.co" ] || [ "$key" = "YOUR_PUBLISHABLE_KEY" ]; then
  echo "pass your own project URL and publishable key. placeholders don't hit anything."
  echo "  bash rls-curl-check.sh https://YOUR_PROJECT.supabase.co sb_publishable_YOURKEY bookings"
  exit 2
fi

echo "unauthenticated read of public.$table (want [] back):"
curl -s "$url/rest/v1/$table?select=*" -H "apikey: $key"
echo
