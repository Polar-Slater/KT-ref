package local.chenn.killteamguide;
import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.net.Uri;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;

public class MainActivity extends Activity {
    private WebView view;
    private ValueCallback<Uri[]> pdfChoice;
    private static final int PICK_PDF=21;
    private static final String HOST="guide.example";
    private static final Set<String> LINKS=new HashSet<>(Arrays.asList(
        "https://www.warhammer-community.com/en-gb/downloads/kill-team/",
        "https://battlekit.killteam.ru/",
        "https://killteam.cn/"));
    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        view=new WebView(this);
        view.setBackgroundColor(0xff111314);
        // WebView draws over its own padding. Inset the parent so the status bar stays outside the page.
        android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
        frame.setBackgroundColor(0xff111314);
        frame.addView(view);
        frame.setOnApplyWindowInsetsListener((v,insets)->{
            v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(frame);
        WebSettings settings=view.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        view.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params){
                if(!("https://"+HOST+"/index.html").equals(v.getUrl()) ||
                   params.getMode()!=FileChooserParams.MODE_OPEN ||
                   !Arrays.asList(params.getAcceptTypes()).contains("application/pdf"))return false;
                if(pdfChoice!=null)pdfChoice.onReceiveValue(null);
                pdfChoice=callback;
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/pdf").putExtra(Intent.EXTRA_LOCAL_ONLY,true);
                try{startActivityForResult(pick,PICK_PDF);}
                catch(android.content.ActivityNotFoundException e){pdfChoice=null;callback.onReceiveValue(null);}
                return true;
            }
        });
        view.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){
                if(req.isForMainFrame() && req.hasGesture() && !req.isRedirect() &&
                   ("https://"+HOST+"/index.html").equals(v.getUrl()) && LINKS.contains(req.getUrl().toString())){
                    try{
                        startActivity(new Intent(Intent.ACTION_VIEW,req.getUrl()).addCategory(Intent.CATEGORY_BROWSABLE));
                    }catch(android.content.ActivityNotFoundException|SecurityException ex){
                        v.evaluateJavascript("linkUnavailable()",null);
                    }
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                Uri uri=req.getUrl();
                try{
                    if(!HOST.equals(uri.getHost())||!"https".equals(uri.getScheme()))throw new IOException();
                    String path=uri.getPath().substring(1);
                    if(path.contains("..")||path.contains("\\"))throw new IOException();
                    String type=path.endsWith(".js")?"text/javascript":path.endsWith(".css")?"text/css":path.endsWith(".ttf")?"font/ttf":path.endsWith(".png")?"image/png":path.endsWith(".jpg")?"image/jpeg":path.endsWith(".webp")?"image/webp":"text/html";
                    if(path.toLowerCase(Locale.ROOT).endsWith(".pdf"))throw new IOException();
                    InputStream stream=getAssets().open(path);
                    return new WebResourceResponse(type,type.startsWith("text/")?"UTF-8":null,stream);
                }catch(Exception ex){
                    return new WebResourceResponse("text/plain","UTF-8",404,"Missing",null,new ByteArrayInputStream(new byte[0]));
                }
            }
        });
        view.loadUrl("https://"+HOST+"/index.html");
    }
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code!=PICK_PDF||pdfChoice==null)return;
        ValueCallback<Uri[]> callback=pdfChoice;
        pdfChoice=null;
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        callback.onReceiveValue(uri!=null&&"content".equals(uri.getScheme())?new Uri[]{uri}:null);
    }
    @Override public void onBackPressed(){
        view.evaluateJavascript("window.backAction && window.backAction()",value->{if(!"true".equals(value))finish();});
    }
    @Override protected void onDestroy(){
        if(pdfChoice!=null){pdfChoice.onReceiveValue(null);pdfChoice=null;}
        view.destroy();super.onDestroy();
    }
}
