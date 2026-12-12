package cn.lan.overtime;
import android.app.*;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import java.util.*;
import org.json.JSONObject;

public class ClockWidget extends AppWidgetProvider {
 private static final String START="workledger.START", END="workledger.END";
 private static SharedPreferences prefs(Context c){return c.getSharedPreferences("clock",0);}
 static synchronized JSONObject state(Context c)throws Exception{
  return new JSONObject().put("start",prefs(c).getLong("start",0)).put("end",prefs(c).getLong("end",0));
 }
 static synchronized void change(Context c,String op){
  SharedPreferences p=prefs(c);
  long now=System.currentTimeMillis(),start=p.getLong("start",0);
  SharedPreferences.Editor edit=p.edit();
  if("start".equals(op)&&start==0)edit.putLong("start",now);
  else if("stop".equals(op)&&start>0&&p.getLong("end",0)==0)edit.putLong("end",now);
  else if("clear".equals(op))edit.clear();
  else return;
  if(!edit.commit())throw new IllegalStateException();
  refresh(c);
 }
 static void refresh(Context c){
  AppWidgetManager mgr=AppWidgetManager.getInstance(c);
  ComponentName component=new ComponentName(c,ClockWidget.class);
  if(mgr.getAppWidgetIds(component).length==0)return;
  String pkg=c.getPackageName();
  boolean zh=Locale.getDefault().getLanguage().equals("zh");
  long start=prefs(c).getLong("start",0),end=prefs(c).getLong("end",0);
  RemoteViews v=new RemoteViews(pkg,c.getResources().getIdentifier("clock_widget","layout",pkg));
  int toggle=c.getResources().getIdentifier("toggle_clock","id",pkg);
  int open=c.getResources().getIdentifier("open_app","id",pkg);
  PendingIntent launch=PendingIntent.getActivity(c,14,new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE);
  v.setOnClickPendingIntent(open,launch);
  v.setTextViewText(open,start==0?"WorkLedger":new java.text.SimpleDateFormat("MM/dd HH:mm",Locale.US).format(new Date(start)));
  v.setTextViewText(toggle,end!=0?(zh?"核对记录":"Review"):start==0?(zh?"开始计时":"Start"):(zh?"结束计时":"Stop"));
  v.setOnClickPendingIntent(toggle,end!=0?launch:PendingIntent.getBroadcast(c,15,new Intent(c,ClockWidget.class).setAction(start==0?START:END),PendingIntent.FLAG_IMMUTABLE));
  mgr.updateAppWidget(component,v);
 }
 public void onUpdate(Context c,AppWidgetManager m,int[] ids){refresh(c);}
 public void onReceive(Context c,Intent i){
  if(START.equals(i.getAction()))change(c,"start");
  else if(END.equals(i.getAction()))change(c,"stop");
  else super.onReceive(c,i);
 }
}
