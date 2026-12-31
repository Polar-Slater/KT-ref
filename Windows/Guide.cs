using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

class Guide : Form {
    static readonly HashSet<string> Links=new HashSet<string>(StringComparer.Ordinal){
        "https://www.warhammer-community.com/en-gb/downloads/kill-team/",
        "https://battlekit.killteam.ru/",
        "https://killteam.cn/"
    };
    readonly WebView2 view = new WebView2();
    readonly bool test;
    readonly bool testReader;
    readonly string root=Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,".."));
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [STAThread] public static void Main(string[] args) {
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.Run(new Guide(args.Length>0 ? args[0] : ""));
    }
    Guide(string mode) {
        testReader=mode=="--check-reader";
        test=mode=="--check" || testReader;
        Text="Kill Team • Field Guide v"+Application.ProductVersion;
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor=Color.FromArgb(17,19,20);
        MinimumSize=new Size(500,550);
        Size=new Size(1370,970);
        StartPosition=FormStartPosition.CenterScreen;
        if(test){ShowInTaskbar=false; Opacity=0;}
        view.Dock=DockStyle.Fill;
        view.DefaultBackgroundColor=BackColor;
        Controls.Add(view);
    }
    void Report(string s) {
        if(test) Directory.CreateDirectory(Path.Combine(root,"tmp"));
        if(test) File.AppendAllText(Path.Combine(root,"tmp","windows-test.log"),s+Environment.NewLine);
    }
    // Only a single local copy can be opened. The web page cannot supply filesystem paths.
    string LocalCopy(){
        try{
            string folder=Path.Combine(root,"PDFs","Reference");
            if(!Directory.Exists(folder)||(File.GetAttributes(folder)&FileAttributes.ReparsePoint)!=0)return null;
            var copies=Directory.GetFiles(folder,"*Core Book*.pdf",SearchOption.TopDirectoryOnly);
            if(copies.Length==1 && (File.GetAttributes(copies[0])&FileAttributes.ReparsePoint)==0)return copies[0];
        }catch(IOException){}catch(UnauthorizedAccessException){}
        return null;
    }
    async Task SetupReader(CoreWebView2 web, CoreWebView2Environment env){
        string copy=null, ticket=null;
        web.WebMessageReceived+=(o,e)=>{
            if(e.Source!="https://guide.example/index.html")return;
            string command=e.TryGetWebMessageAsString();
            if(command=="reader-close"){ticket=copy=null;return;}
            if(command!="reader-open")return;
            copy=LocalCopy();
            ticket=copy==null?null:Guid.NewGuid().ToString("N");
            web.PostWebMessageAsString("reader:"+ticket);
        };
        web.NavigationStarting+=(o,e)=>{ticket=copy=null;};
        web.AddWebResourceRequestedFilter("https://reading.guide.example/*",CoreWebView2WebResourceContext.All);
        web.WebResourceRequested+=(o,e)=>{
            if(new Uri(e.Request.Uri).Host!="reading.guide.example")return;
            const string headers="Access-Control-Allow-Origin: https://guide.example\r\nCache-Control: no-store\r\n";
            if(ticket!=null && e.Request.Method=="GET" && e.Request.Uri=="https://reading.guide.example/"+ticket){
                string path=copy;
                ticket=copy=null;
                try{
                    e.Response=env.CreateWebResourceResponse(File.OpenRead(path),200,"OK",headers+"Content-Type: application/pdf");
                    return;
                }catch(IOException){}catch(UnauthorizedAccessException){}
            }
            e.Response=env.CreateWebResourceResponse(null,404,"Missing",headers);
        };
        await web.AddScriptToExecuteOnDocumentCreatedAsync("window.localReaderAvailable=true");
    }
    protected override async void OnShown(EventArgs args) {
        base.OnShown(args);
        try {
            string profile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"KillTeamGuide",test?"SmokeTest":"UserData");
            var env=await CoreWebView2Environment.CreateAsync(null,profile);
            await view.EnsureCoreWebView2Async(env);
            var web=view.CoreWebView2;
            web.SetVirtualHostNameToFolderMapping("guide.example",Path.Combine(root,"app"),CoreWebView2HostResourceAccessKind.Deny);
            await SetupReader(web,env);
            var checkedLinks=new HashSet<string>(StringComparer.Ordinal);
            web.NavigationStarting+=(o,e)=>{
                if(e.Uri.StartsWith("https://guide.example/",StringComparison.Ordinal))return;
                e.Cancel=true;
                if(web.Source!="https://guide.example/index.html" || !Links.Contains(e.Uri) || e.IsRedirected)return;
                if(test){checkedLinks.Add(e.Uri);return;}
                if(!e.IsUserInitiated)return;
                try{
                    System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(e.Uri){UseShellExecute=true});
                }catch(System.ComponentModel.Win32Exception){
                    web.ExecuteScriptAsync("linkUnavailable()");
                }
            };
            web.NewWindowRequested+=(o,e)=>{e.Handled=true;};
            web.Settings.AreDefaultContextMenusEnabled=false;
            web.Settings.IsStatusBarEnabled=false;
            if(test) web.NavigationCompleted+=async(o,e)=>{
                if(!e.IsSuccess)return;
                try {
                    Report(await web.ExecuteScriptAsync("document.body.innerText.slice(0,90)"));
                    if(testReader){
                        await web.ExecuteScriptAsync("for(let i=0;i<5;i++)document.querySelector('.logo').click()");
                        bool ready=false;
                        for(int i=0;i<120&&!ready;i++){
                            await Task.Delay(250);
                            ready=await web.ExecuteScriptAsync("(()=>{if(!modal.open)document.querySelector('.bookGrid [data-do=\"localPage:44\"]')?.click();return !!document.querySelector('.localSheet canvas')})()")=="true";
                        }
                        Report("Local page rendered "+ready);
                        if(!ready)Report(await web.ExecuteScriptAsync("document.querySelector('.localReader')?.innerText"));
                        string hidden=await web.ExecuteScriptAsync("modal.close();document.querySelector('.logo').click();!document.querySelector('.localReader,[data-do=\"core:4\"]')&&!localReader.enabled");
                        Report("Local tab hidden "+hidden);
                        if(!ready||hidden!="true") Environment.ExitCode=1;
                        Close();return;
                    }
                    string links=await web.ExecuteScriptAsync("(()=>{action('nav:links');return Array.from(document.querySelectorAll('.resourceCard'),a=>a.href).join('|')})()");
                    if(!Links.SetEquals(links.Trim('"').Split('|')))Environment.ExitCode=1;
                    for(int i=0;i<3;i++){
                        await web.ExecuteScriptAsync("document.querySelectorAll('.resourceCard')["+i+"].click()");
                        for(int retry=0;retry<20&&checkedLinks.Count<=i;retry++)await Task.Delay(50);
                    }
                    Report("External links intercepted "+checkedLinks.Count);
                    if(!Links.SetEquals(checkedLinks)||web.Source!="https://guide.example/index.html")Environment.ExitCode=1;
                    await web.ExecuteScriptAsync("action('nav:team')");
                    string checkedTeams=await web.ExecuteScriptAsync("teams.filter(d=>[0,1].every(l=>inspectRoster(d,exampleRoster(d.slug),[],l).ok)).length");
                    Report("Bilingual roster examples "+checkedTeams);
                    if(checkedTeams!="50")Environment.ExitCode=1;
                    string duel=await web.ExecuteScriptAsync("(()=>{const s='wrecka-krew',g=makeBattle(get(s),exampleRoster(s),[]);beginSequence(g);addOpponent(g,{slug:s,roster:exampleRoster(s),equipment:[]});g.opponent.units[0].hp=0;refreshScore(g);action('card:battleclade:rule:16');return g.vp[0]===1&&g.vp[1]===0&&!!document.querySelector('.currentRule')&&classifyDie(5,3,5)===2})()");
                    Report("Duel, dice and corrections "+duel);
                    if(duel!="true")Environment.ExitCode=1;
                    string reference=await web.ExecuteScriptAsync("(()=>{action('nav:core');action('topic:guard');return !!document.querySelector('.ruleArticle')&&!document.querySelector('canvas')})()");
                    Report("Text reference "+reference);
                    if(reference!="true")Environment.ExitCode=1;
                    foreach(string step in new[]{"card:wrecka-krew:op:0","switch","original:2","doc:kill-team-lite-rules:1","doc:universal-equipment:2"}){
                        await web.ExecuteScriptAsync("action('"+step+"')");
                        string msg=await web.ExecuteScriptAsync("document.querySelector('#reader .nativePage')?.innerText.length>10&&!document.querySelector('canvas')");
                        Report(step+" "+msg);
                        if(msg!="true")Environment.ExitCode=1;
                    }
                }catch(Exception er){Report(er.ToString());Environment.ExitCode=1;}
                Close();
            };
            web.Navigate("https://guide.example/index.html");
        } catch(Exception err) {
            if(test)Report(err.ToString());
            else MessageBox.Show("Please check Microsoft Edge WebView2 Runtime and the app folder.\n"+err.Message,Text);
            Environment.ExitCode=1;Close();
        }
    }
}
