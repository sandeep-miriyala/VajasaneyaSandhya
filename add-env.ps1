$vars = @{
    "NEXT_PUBLIC_FIREBASE_API_KEY"             = "AIzaSyDQaLf_edTJUDZ2Ho0OhfkVW0fvE5bRT4E"
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"         = "vajasaneyasandhya.firebaseapp.com"
    "NEXT_PUBLIC_FIREBASE_DATABASE_URL"        = "https://vajasaneyasandhya-default-rtdb.firebaseio.com"
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID"          = "vajasaneyasandhya"
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET"      = "vajasaneyasandhya.firebasestorage.app"
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID" = "538462364579"
    "NEXT_PUBLIC_FIREBASE_APP_ID"              = "1:538462364579:web:3490ac70171c77aea0f016"
}
foreach ($name in $vars.Keys) {
    $value = $vars[$name]
    Write-Host "Adding $name..." -ForegroundColor Green
    echo $value | vercel env add $name preview
    echo $value | vercel env add $name development
}
Write-Host "Done! Deploying..." -ForegroundColor Cyan
vercel --prod
