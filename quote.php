<?php
ini_set('display_errors','0');
header('Content-Type: application/json');
header('Cache-Control: no-store');
function finish($code) {
    http_response_code($code);
    echo json_encode(['ok'=>$code===200]);
    exit;
}
if ($_SERVER['REQUEST_METHOD']!=='POST' || ($_SERVER['HTTP_X_CAT_QUOTE']??'')!=='1') finish(403);
if (($_SERVER['CONTENT_LENGTH']??0)>20000 || !empty($_POST['Website'])) finish(400);
$data=[];
foreach (['Name','Email','Trip','Arrival','Guests','Vehicle','Shift','Nights','Drives','Stay','Meals','Transfers','Notes'] as $key) {
    $v=$_POST[$key]??'';
    if (!is_string($v) || strlen($v)>1400 || preg_match('/[\x00-\x1f\x7f]/',$v)) finish(422);
    $data[$key]=trim($v);
    if ($key!=='Notes' && $data[$key]==='') finish(422);
}
$email=$data['Email'];
if (!filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>254 || strlen($data['Name'])>320) finish(422);
$date=DateTimeImmutable::createFromFormat('!Y-m-d',$data['Arrival']);
if (!$date || $date->format('Y-m-d')!==$data['Arrival'] || $date<new DateTimeImmutable('yesterday midnight')) finish(422);
foreach (['Guests'=>[1,500],'Nights'=>[0,90],'Drives'=>[1,100]] as $key=>[$min,$max]) {
    if (filter_var($data[$key],FILTER_VALIDATE_INT)===false || $data[$key]<$min || $data[$key]>$max) finish(422);
}
$file=fopen(sys_get_temp_dir().'/cat-quote-'.hash('sha256',__DIR__.$_SERVER['REMOTE_ADDR']),'c+');
if (!$file || !flock($file,LOCK_EX)) finish(503);
$times=array_filter(json_decode(stream_get_contents($file),true)?:[],fn($t)=>$t>time()-600);
if (count($times)>=5) finish(429);
$times[]=time();
rewind($file);
ftruncate($file,0);
fwrite($file,json_encode(array_values($times)));
fclose($file);
$body="Ranthambore quote request from ranthamborebycat.online\r\n";
foreach ($data as $key=>$value) $body.="$key: $value\r\n";
$headers="From: Cat Tour and Travels <enquiries@ranthamborebycat.online>\r\nReply-To: $email\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64";
finish(function_exists('mail') && mail('bookings@cattourandtravels.com','Ranthambore quote request',chunk_split(base64_encode($body)),$headers)?200:503);
