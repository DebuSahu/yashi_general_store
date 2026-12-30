package com.yashigeneralstore.app;

import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.tasks.Task;

@CapacitorPlugin(name = "NativeGoogleAuth")
public class NativeGoogleAuthPlugin extends Plugin {

    private GoogleSignInClient buildClient(String serverClientId) {
        GoogleSignInOptions.Builder builder = new GoogleSignInOptions.Builder(
                GoogleSignInOptions.DEFAULT_SIGN_IN
        )
                .requestEmail()
                .requestProfile();

        if (serverClientId != null && !serverClientId.trim().isEmpty()) {
            builder.requestIdToken(serverClientId.trim());
        }

        return GoogleSignIn.getClient(getActivity(), builder.build());
    }

    @PluginMethod
    public void signIn(PluginCall call) {
        String serverClientId = call.getString("serverClientId", "");

        if (getActivity() == null) {
            call.reject("Activity unavailable", "NO_ACTIVITY");
            return;
        }

        GoogleSignInClient client = buildClient(serverClientId);

        // Sign out first so Android always shows the native Google account chooser inside the app
        client.signOut().addOnCompleteListener(getActivity(), task -> {
            Intent signInIntent = client.getSignInIntent();
            startActivityForResult(call, signInIntent, "handleSignInResult");
        });
    }

    @ActivityCallback
    private void handleSignInResult(PluginCall call, ActivityResult result) {
        if (call == null) {
            return;
        }

        Intent data = result != null ? result.getData() : null;
        if (data == null) {
            call.reject("Google Sign-In was canceled.", "12501");
            return;
        }

        Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(data);
        try {
            GoogleSignInAccount account = task.getResult(ApiException.class);
            if (account == null || account.getEmail() == null) {
                call.reject("Could not read Google account details.", "NO_ACCOUNT");
                return;
            }

            JSObject ret = new JSObject();
            ret.put("email", account.getEmail());
            ret.put("name", account.getDisplayName() != null ? account.getDisplayName() : account.getGivenName());
            Uri photo = account.getPhotoUrl();
            ret.put("avatar", photo != null ? photo.toString() : null);
            ret.put("googleSub", account.getId());
            ret.put("idToken", account.getIdToken());
            ret.put("verified", true);
            call.resolve(ret);
        } catch (ApiException e) {
            int code = e.getStatusCode();
            if (code == 12501) {
                call.reject("Google Sign-In was canceled.", "12501");
            } else if (code == 10) {
                call.reject(
                        "Android OAuth setup missing (Code 10). Add an Android OAuth Client ID in Google Cloud Console with package com.yashigeneralstore.app and your release SHA-1 fingerprint.",
                        "10"
                );
            } else if (code == 7) {
                call.reject("Network error during Google Sign-In. Please check your internet connection.", "7");
            } else {
                call.reject("Google Sign-In failed (code " + code + ").", String.valueOf(code));
            }
        }
    }

    @PluginMethod
    public void signOut(PluginCall call) {
        if (getActivity() == null) {
            call.resolve();
            return;
        }
        GoogleSignInClient client = buildClient("");
        client.signOut().addOnCompleteListener(getActivity(), task -> call.resolve());
    }
}
