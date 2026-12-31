// Each branch names a real outcome or the rule to consult next.
// The reference never edits the match or consumes a roll.
const checksByTopic={
 strategy:[['Did both players pass consecutively?','双方连续跳过了吗？'],['Start Firefight','进入交战','orders'],['Offer the next gambit','轮到下一方计划','ploys']],
 initiative:[['Did the standard initiative roll end in a tie?','标准先手掷骰是否平手？'],['Previous non-initiative player chooses','原后手方决定'],['Winner chooses','胜者决定']],
 orders:[['Do you have another ready operative when play returns?','再轮到你时还有就绪特工吗？'],['Start a new activation','开始下一次激活','actions'],['Check Counteract or end the phase','检查反应或结束阶段','counteract']],
 counteract:[['Is a ready enemy still waiting?','敌方还有就绪特工吗？'],['Check an eligible Engage model or pass','检查可反应的交战特工或跳过'],['End Firefight if both sides are spent','双方均待机则结束交战','end']],
 actions:[['Can you pay and complete the action legally?','能否支付费用并合法完成？'],['Resolve, then check remaining AP','结算后检查剩余 AP','stats'],['Cancel and restore the prior position','取消并恢复先前位置']],
 move:[['Must you start inside enemy control?','起点是否位于敌方控制范围内？'],['Check Fall Back instead','检查后撤','fallback'],['Check route, cost and endpoint','检查路线、费用和终点','bases']],
 charge:[['Can you end within enemy control?','能在敌方控制范围内结束吗？'],['Check remaining AP for Fight','检查是否有 AP 近战','fight'],['No legal charge','不能完成冲锋']],
 shoot:[['Is the visible target concealed in cover?','可见目标是否隐匿且有掩护？'],['Check Seek or Vantage before selecting','先检查追踪或制高点','vantage'],['Check range and friendly control','检查射程及友军控制','target']],
 target:[['Is a friendly operative in the enemy’s control range?','敌方目标的控制范围内有友军吗？'],['Normal shooting prohibited','通常无法射击','control'],['Check range, order and cover','检查射程、命令和掩护','cover']],
 saves:[['Must you block a critical hit?','要抵消关键命中吗？'],['One critical or two normal saves','一个关键或两个普通豁免'],['Either save blocks one normal','任一豁免抵消一个普通']],
 fight:[['Both operatives alive with successes left?','双方存活且各有成功骰？'],['Alternate one die at a time','每次交替结算一枚','strike'],['Stop on casualty, otherwise finish remaining dice','残废则停止，否则结算余骰','out']],
 out:[['Did prevention succeed?','成功阻止残废了吗？'],['Follow the rescue, skip removal','执行救援，跳过移除'],['Resolve casualty triggers before removal','移除前处理残废触发','place']],
 markers:[['Is the marker being carried?','标记正在被携带吗？'],['Carrier alone controls it','只有携带者控制','pickup'],['Compare the contesting APL totals','比较争夺者 APL 总和','stats']],
 climb:[['Can the ladder stay in range for the whole climb?','整次攀爬梯子都在控制范围内吗？'],['Check the ladder discount','检查梯子减免','ladder'],['Pay full climb cost','支付完整攀爬费用']],
 jump:[['Must you climb over a departure rampart?','出发点须翻越胸墙吗？'],['Pay for climbing first','先支付攀爬距离','climb'],['Measure a straight jump','测量直线跳跃']],
 vantage:[['Is the lower target on Engage?','下方目标持交战命令吗？'],['Check Accurate 1 or 2','检查精准 1 或 2','weapon0'],['Check Light cover and improved saves','检查轻型掩护与额外豁免','saves']],
 guard:[['Interrupt after this enemy action?','敌方本次行动后打断吗？'],['Resolve a free Shoot or Fight','结算免费射击或近战','interrupt'],['Check if Guard expires','检查戒备是否解除']],
 cover:[['Is the target within 2″ of the shooter?','目标距射手在 2″ 内吗？'],['No ordinary cover','通常无掩护','target'],['Test intervening terrain in control range','检查控制范围内的介入地形','lines']],
 obscure:[['Is intervening Heavy terrain more than 1″ from both?','介入重型地形距双方均超过 1″ 吗？'],['Check Vantage exceptions and cover choice','检查制高点例外和掩护选择','rampart'],['This part does not obscure','该部分不提供遮挡']],
 damage:[['Are remaining wounds strictly below half?','剩余耐伤严格低于一半吗？'],['If still active, apply injury','仍存活则应用受创','stats'],['Check wounded effects only','仅检查负伤效果']],
 stungren:[['Is this model a valid target?','此模型是有效目标吗？'],['Test on 2+','检定 2+'],['Test on 3+','检定 3+']],
 weapon17:[['Did you retain any criticals?','已保留关键成功？'],['Severe cannot upgrade a die','严重无法升级骰子'],['May upgrade one normal','可以升级一个普通成功']],
 scan:[['Did removed scanners total at least 8?','移除的扫描仪合计至少 8 点？'],['Score 2 VP','获得 2 VP'],['6–7 earns 1 VP, lower earns zero','6–7 点得 1 VP，更低为零']],
 breachpoint:[['Also shooting or charging this activation?','这次激活还要射击或冲锋吗？'],['Pay at least 2 AP','至少支付 2 AP'],['Check discount eligibility','检查减免条件','breachgear']]
}
function detailSearch(t){
 const d=guideDetails[t.id]
 return [d.condition,d.tip,d.steps||[],checksByTopic[t.id]||[]].flat(4).join(' ')
}
function sourceName(t,l){
 const names={equipment:['Universal Equipment','通用装备'],tac:['BattleKit · Tac Ops','BattleKit · 战术行动'],zones:['BattleKit · Terrain','BattleKit · 地形']}
 return (names[t.source]||['Printed rules','印刷规则'])[l]
}
function ruleFlow(t,l){
 const quiz=checksByTopic[t.id],steps=guideDetails[t.id].steps
 if(!quiz&&!steps)return ''
 const strip=steps?'<div class="flowSteps">'+steps.map(([label],i)=>button('refStep:'+i,'<b>'+(i+1)+'</b>'+esc(label[l]),'stepJump')).join('<i aria-hidden="true">→</i>')+'</div>':''
 const fork=quiz?'<div class="fork"><strong>'+esc(quiz[0][l])+'</strong><div>'+quiz.slice(1).map((answer,i)=>'<div><button class="branch" aria-pressed="false" data-do="refBranch:'+i+'"><b>'+(l?(i?'否':'是'):(i?'No':'Yes'))+'</b>'+esc(answer[l])+'</button>'+(answer[2]?button('topic:'+answer[2],esc(topicById.get(answer[2]).name[l])+icon('right'),'followRule'):'')+'</div>').join('')+'</div></div>':''
 return '<section class="pathway"><h4>'+(l?'流程图':'Flowchart')+(steps?'<span>'+(l?'点击步骤查看详解':'Select a step for details')+'</span>':'')+'</h4>'+strip+fork+'</section>'
}
function numberedRules(t,l){
 const d=guideDetails[t.id],steps=d.steps
 const split=t.parts?t.parts.map(p=>p[l]):t.body[l].split(l?/(?<=。)/:/(?<=\.)\s+/).filter(Boolean)
 const items=steps?steps.map(([caption,body])=>[caption[l],body[l]]):split.map(value=>['',value])
 return '<ol class="howTo">'+items.map(([label,body],i)=>'<li tabindex="-1" data-step="'+i+'">'+(label?'<strong>'+esc(label)+'</strong>':'')+esc(body)+'</li>').join('')+'</ol>'
}
function ruleContent(t,l){
 const detail=guideDetails[t.id]
 const box=(cls,label,value)=>'<section class="'+cls+'"><strong>'+label+'</strong>'+esc(value)+'</section>'
 return box('ruleLimit',l?'条件与限制':'Conditions',detail.condition[l])+ruleDiagram(t,l)+ruleFlow(t,l)+numberedRules(t,l)+refTable(t,l)+box('ruleAdvice',l?'战术提示':'Tactical note',detail.tip[l])
}
function scrollToRuleStep(n){
 const row=rulePanel.querySelector('[data-step="'+n+'"]')
 if(!row)return
 for(const node of rulePanel.querySelectorAll('.selectedStep'))node.classList.remove('selectedStep')
 row.classList.add('selectedStep')
 row.focus({preventScroll:true})
 rulePanel.scrollTop+=row.getBoundingClientRect().top-rulePanel.querySelector('.dialogtop').getBoundingClientRect().bottom-14
}
function markBranch(i){
 rulePanel.querySelectorAll('.branch').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i&&b.getAttribute('aria-pressed')!=='true')))
}
