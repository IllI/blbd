/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GoalsBoard, type BoardControls } from '@/components/goals/GoalsBoard';
import { Avatar } from '@/components/ui/Avatar';
import { createClient } from '@/lib/supabase/client';
import { SITE_URL } from '@/lib/env';
import { displayNameOf, formatDate } from '@/lib/utils';
import { PAID_TIERS, tierConfig } from '@/lib/tiers';
import type { Goal, GoalCategory, Profile } from '@/lib/types';
import type { WebflowPost } from '@/lib/webflow';
import '../../../public/round3/theme.css';
import '../../../public/round3/dashboard.css';

type Member = Pick<Profile, 'id' | 'display_name' | 'avatar_url' | 'bio' | 'created_at' |
  'is_public' | 'show_goals_publicly' | 'membership_tier' | 'is_admin'>;
type Props = {
  member: Member;
  goals: Goal[] | null;
  posts: Pick<WebflowPost, 'title' | 'slug' | 'summary'>[];
  comments: string[] | null;
};
const images = [
  ['7e01c9ee7c099d72', '9d2971dab573e58a'],
  ['c56d8dfc7a4fb7a9', '712afdf5793a051b'],
  ['09a85db117d98a3d', '5842c016da09e2e9'],
];
const categories: GoalCategory[] = ['living', 'dying'];
const ideas = ['Write the letters', 'Make the will', 'Pick the playlist'];
const colors = ['r-green', 'r-night', 'r-purple'];

function Photo({ index }: { index: number }) {
  return <picture>
    <source media="(max-width:767px)" srcSet={`/round3/${images[index][1]}.png`}/>
    <img src={`/round3/${images[index][0]}.png`} alt=""/>
  </picture>;
}

function Ten({ board, name }: { board: BoardControls; name: string }) {
  const [time, setTime] = useState('evening');
  const [moving, setMoving] = useState('');
  useEffect(() => {
    const hour = new Date().getHours();
    setTime(hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening');
  }, []);
  return <div className="r3 r-dashboard">
    <h1 className="r-duo r-hello"><span>Good {time},</span> <span>{name}.</span></h1>
    <div className="r-duo r-progress" aria-live="polite">
      {categories.map(category => {
        const count = board.goals.filter(g => g.category === category).length;
        return <div key={category}>
          <span><span className="r-sr">{category} </span>{count} of 5 written</span>
          <div>{[1,2,3,4,5].map(n => <i key={n} className={n <= count ? 'filled' : n > board.slots ? 'locked' : ''}/>)}</div>
        </div>;
      })}
    </div>
    <div className="r-duo r-lists" id="ten">
      {categories.map(category => {
        const dark = category === 'dying';
        const list = board.goals.filter(g => g.category === category);
        return <section key={category} className={dark ? 'r-night' : 'r-paper'}>
          <header><h2>{dark ? 'Dying' : 'Living'}</h2><p>The things that make {dark ? 'leaving lighter' : 'being here worth it'}</p></header>
          {[1,2,3,4,5].map(n => {
            const goal = list.find(g => g.position === n);
            const number = <b className="r-index">0{n}</b>;
            if (goal) return <div key={n} className={`r-slot r-filled ${dark ? 'r-charcoal' : 'r-white'}`}
              onDragOver={e => e.preventDefault()} onDrop={() => board.drop(goal)}>
              {number}
              <button className="r-check" aria-label={`Complete ${goal.title}`} aria-pressed={goal.is_completed}
                onClick={() => board.toggle(goal)}>{goal.is_completed && '✓'}</button>
              <div className="r-goal"><strong>{goal.title}</strong>
                {goal.target_date && <time className="r-green" dateTime={goal.target_date}>{formatDate(goal.target_date + 'T12:00:00')}</time>}
                {goal.description && <small>{goal.description}</small>}
              </div>
              <button aria-label={`Edit ${goal.title}`} onClick={() => board.edit(goal)}><img src="/round3/f424c950282f40cb.svg" alt=""/></button>
              <button draggable onDragStart={() => board.drag(goal.id)} onDragEnd={() => board.drag(null)}
                aria-label={`Reorder ${goal.title}`} aria-expanded={moving === goal.id}
                onClick={() => setMoving(moving === goal.id ? '' : goal.id)}><img src="/round3/31b7c82ce9f2ac70.svg" alt=""/></button>
              {moving === goal.id && <div className="r-move">
                {list.length === 1 && 'Add a second goal to reorder.'}
                {list.some(g => g.position < n) && <button onClick={() => board.move(goal,-1)}>Move up</button>}
                {list.some(g => g.position > n) && <button onClick={() => board.move(goal,1)}>Move down</button>}
                <a href="/goals">Manage goals</a>
              </div>}
            </div>;
            if (n > board.slots) return <a key={n} className="r-slot r-locked" href="/checkout?tier=supporter">
              {number}<img src={dark ? '/round3/6ecd2f92339b123d.svg' : '/round3/84e1ed20d20130a1.svg'} alt="Locked"/>Supporter slot
            </a>;
            return <div key={n}>
              <div className="r-slot r-empty">
                <button onClick={() => board.add(category,n)}>{number}
                  <img src={dark ? '/round3/89f5ea99e11b1bee.svg' : '/round3/5d46c5ca8f30605d.svg'} alt=""/>
                  Add {n === 1 ? 'your first' : 'a'} {category} goal
                </button>
                {!dark && n === list.length + 1 && <a className="r-text" href={SITE_URL + '/#ideas'}>Browse ideas</a>}
              </div>
              {dark && n === 1 && <div className="r-ideas">Ideas {ideas.map((idea,i) =>
                <button key={idea} className={['r-purple','r-yellow','r-red'][i]} onClick={() => board.add(category,n,idea)}>{idea}</button>)}</div>}
            </div>;
          })}
          {!dark && board.slots === 2 && <p>Free members get 2 slots per list. Tick one off when it is done and it gets saved.</p>}
        </section>;
      })}
    </div>
  </div>;
}

function Privacy({ member }: { member: Member }) {
  const [prefs,setPrefs] = useState({ is_public: member.is_public, show_goals_publicly: member.show_goals_publicly });
  const [busy,setBusy] = useState(false);
  const [failed,setFailed] = useState(false);
  async function change(key: keyof typeof prefs) {
    setBusy(true);
    setFailed(false);
    try {
      const patch = key === 'is_public' ? { is_public: !prefs.is_public }
        : { show_goals_publicly: !prefs.show_goals_publicly };
      const { data, error } = await createClient().from('profiles').update(patch)
        .eq('id',member.id).select('is_public,show_goals_publicly').single();
      if (error) throw error;
      setPrefs(data);
    } catch { setFailed(true); }
    finally { setBusy(false); }
  }
  return <>{(['is_public','show_goals_publicly'] as const).map(key =>
    <button key={key} type="button" className="r-switch" role="switch"
      disabled={busy || (key === 'show_goals_publicly' && !prefs.is_public)}
      aria-checked={prefs[key]} onClick={() => change(key)}>
      {key === 'is_public' ? 'Show my profile in the community' : 'Show my goals on my profile'}<i/>
    </button>)}
    {failed && <p role="alert">Couldn’t save your preference. Please try again.</p>}
  </>;
}

export function RoundDashboard({ member, goals, posts, comments }: Props) {
  const name = displayNameOf(member);
  const first = name.split(/\s+/)[0];
  const plan = tierConfig(member.membership_tier);
  const circle = plan.canViewDirectory ? '/community' : '/checkout';
  const journal = posts.length ? '/blog' : SITE_URL + '/blog';
  const articles = posts.length ? posts : [
    { title: 'Collaboration with like-minded people', slug: 'breaking-the-stigma-mental-health-awareness', summary: 'Connect with people who share your goals in both life and death.' },
    { title: 'Connection and Community through events', slug: 'embracing-entrepreneurship-the-rise-of-gen-z-entrepreneurs', summary: 'Meet other members in person and online.' },
  ];
  const [leaving,setLeaving] = useState(false);
  const [failed,setFailed] = useState(false);
  async function logout() {
    setLeaving(true);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      window.location.replace('https://blbd.webflow.io/log-in');
    } catch { setLeaving(false); setFailed(true); }
  }
  const nav = <><a href="#ten">Your ten</a><a href={journal}>Journal</a>
    <a href={circle}>Circle {!plan.canViewDirectory && <img src="/round3/e380dd5394a0b332.svg" alt="Locked"/>}</a></>;
  const signOut = <button disabled={leaving} onClick={logout}>{leaving ? 'Signing out…' : 'Sign out'}</button>;
  return <main>
    <div className="r3 r-dashboard">
      <header className="r-nav">
        <nav className="r-links">{nav}</nav>
        <details className="r-menu"><summary aria-label="Navigation"><img src="/round3/bfdf13170612265f.svg" alt=""/></summary><nav>{nav}</nav></details>
        <a href={SITE_URL}><img className="r-logo" src="/round3/3a2fe71a41586977.png" alt="BLBD"/></a>
        <div className="r-actions"><b className="r-tag r-yellow">{plan.name} plan</b>
          <details className="r-account">
            <summary aria-label="Account"><span>{first}</span><Avatar name={name} url={member.avatar_url} size={46}/></summary>
            <nav className="r-white"><Link href="/profile">Edit profile</Link><a href="/goals">Manage goals</a><a href="/settings">Settings</a>
              {member.is_admin && <><a href="/admin">Administration</a><a href="/admin/newsletter">Newsletter</a></>}
              {signOut}</nav>
          </details>
        </div>
      </header>
    </div>
    {failed && <p className="r-failure" role="alert">Unable to log out. Please try again.</p>}
    {goals ? <GoalsBoard userId={member.id} tier={plan.id} initialGoals={goals}>
      {board => <Ten board={board} name={first}/>}
    </GoalsBoard> : <p role="alert">Couldn’t load your goals. <a href="/dashboard">Retry</a></p>}
    <div className="r3 r-dashboard">
      {plan.id === 'free' && <aside className="r-banner r-green">Unlock all ten, comments and the member circle
        <a className="r-pill r-night" href="/checkout?tier=supporter">${tierConfig('supporter').price} a month</a></aside>}
      <div className="r-duo r-info">
        <section className="r-paper"><h2>You</h2>
          <div className="r-card r-white">
            <div className="r-profile"><Avatar name={name} url={member.avatar_url} size={64}/>
              <div><h3>{name}</h3><small>Member since {formatDate(member.created_at)}</small></div>
              <Link href="/profile" className="r-pill r-outline">Edit profile</Link>
            </div>
            <div className="r-bio r-paper">{member.bio || 'Bio: what brought you here?'}<Link href="/profile" className="r-text">{member.bio ? 'Edit' : 'Add'}</Link></div>
            <Privacy member={member}/>
          </div>
          <div className="r-card r-white">
            <h3>Membership <span className="r-tag r-yellow">{plan.name}</span></h3>
            <p>{plan.id === 'free' ? 'You get the blog, a public profile, and 2 living + 2 dying goals. BLBD runs on member support, so pick what fits.' : plan.perks.join(' · ')}</p>
            <div className="r-options">{PAID_TIERS.map((tier,i) => {
              const option = tierConfig(tier);
              return <a key={tier} href={'/checkout?tier=' + tier} className={colors[i]}>
                <strong>{option.name}</strong><b>${option.price}<small>/mo</small></b><span>{option.tagline}</span>
              </a>;
            })}</div>
            <small>Change or cancel any time. Payments are handled by Stripe.</small>
          </div>
        </section>
        <section className="r-night"><h2>The collective</h2>
          <div className="r-card r-charcoal">
            <h3>From the journal <a className="r-text" href={journal}>Read all</a></h3>
            {articles.map((post,i) => <a key={post.slug} href={(posts.length ? '/blog/' : SITE_URL + '/blog-posts/') + post.slug} className="r-post">
              <Photo index={i}/><div><strong>{post.title}</strong><p>{post.summary}</p></div></a>)}
            <p className="r-comments"><strong>Your comments. </strong>{comments === null ? 'Couldn’t load comments.' : comments.length ?
              comments.map((slug,i) => <a key={i} className="r-text" href={'/blog/' + slug}>{slug} </a>) :
              'None yet. Join a conversation on the blog and it will show up here.'}</p>
          </div>
          <div className="r-collective">
            <div className="r-card r-purple"><h3>{!plan.canViewDirectory && <img src="/round3/e7cfb204c7cd2913.svg" alt="Locked"/>} The circle</h3>
              <p>The member directory is for supporters and up.</p>
              <a href={circle} className="r-pill r-night">{plan.canViewDirectory ? 'Open directory' : 'See the tiers'}</a></div>
            <div className="r-card r-charcoal"><Photo index={2}/><h3>Gatherings</h3>
              <p>In person and online, around ten times a year. Encouraged, not mandatory.</p>
              <a href={SITE_URL + '/#updates'} className="r-tag r-red">Get gathering updates</a></div>
          </div>
        </section>
      </div>
      <footer className="r-footer"><div><a href="/settings">Settings</a><Link href="/profile">Profile</Link><span>© BLBD 2026</span></div>
        <nav><a href={SITE_URL}>Back to blbd.life</a>{signOut}</nav></footer>
    </div>
  </main>;
}
