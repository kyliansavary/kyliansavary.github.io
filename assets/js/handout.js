/* One-page handout: "Print one-page handout" in the help card of every lesson.
   Load after assets/js/lesson-tools.js; it adds assets/css/handout.css itself.

   The page is built from the lesson's own slides each time it is opened, so there is only one copy of the words.
   Nothing is reworded or cut short: an item is printed whole or left for the lesson, and a slide's warnings, its POH notes
   and any note with a limit or a condition are printed with the steps or numbers they belong to.

   PICK says which slides supply each part. Per lesson: a letter for the part, then slide numbers as the page counter shows them:
     o objective   d drawing (the first that fits)   s key steps   k key points   n numbers table   e common errors   r risks
     .abc after a number is a check on that slide's title. If slides were added or removed it finds the slide again.
       A number without it is used as it is. __handout.codes() prints the line for the open lesson with fresh checks.
     d:2   the second drawing on that slide     di   use the FAA picture, not the drawing
   A lesson that is not in PICK gets no handout button. */
(() => {
'use strict';
const PICK = {
'lessons/airworthiness-requirements': 'o4.4os d37.5vi k38.ybt,39.esm n7.yor,14.ges',
'lessons/cfi-i-a-human-behavior': 'o2.bbo d11.n9q s18.rj9 k16.77f,17.nq0,31.apg r42.ypk,41.q11',
'lessons/cfi-i-b-learning-process': 'o2.o06 d14.fzl k8.s5i,16.3v1,32.sfi,29.0ly r47.k0m,48.mss,49.l68',
'lessons/cfi-i-c-course-development': 'o2.q60 d8.sl4,11.z9w k9.cne,14.wsr,25.04s,30.od4,15.n4l r43.7ej',
'lessons/cfi-i-d-assessment': 'o2.q60 d7.ngw k8.496,12.kyw,13.0kg,33.nse r44.i7i',
'lessons/cfi-i-e-professional-environment': 'o2.6ht d28.ef6,29.4aq k22.vz3,34.bqw,21.8g0,31.8qg r51.0ap,52.r31',
'lessons/cfi-i-f-risk-management': 'o6.8dt d30.cud,17.hce k10.uly,12.nrh,33.twh,40.iv1 r47.f75',
'lessons/cfi-ii-j-14cfr-publications': 'o2.f5o d9.d6d k17.ivq,13.o0j,28.pdr,22.k22 n36.se1 r37.1j4',
'lessons/cfi-ii-k-endorsements': 'o2.8b1 d12.jve,25.ce6 k19.7to,43.9mo,10.5ju,7.45x n25.ce6',
'lessons/cfi-iii-a-pilot-qualifications': 'o2.uc2 d6.ilr,16.fxs k17.nq8,19.s23,29.orv,30.5yl n21.aps r50.xwr',
'lessons/cfii-a-flight-instruments': 'd41.kss k52.bsb,42.rnr,32.6ov,38.qu6 n23.xhd',
'lessons/cfii-b-ifr-cross-country': 'd20.oqy,14.iho k49.v15,31.b2r,12.33s',
'lessons/cfii-c-regulations-publications': 'd19.oyb k6.w74,5.6ly,19.oyb,32.q2q o2.cpq',
'lessons/cross-country-flight-planning': 'o2.f3a d12.nj7 s7.a9o k6.3fh,13.se8,32.lwb n14.wmh r39.4bd',
'lessons/flight-controls-systems': 'o2.f3a d14.7lq,8.lcj k7.f3e,8.lcj,10.frv,12.4vl n25.o40 r56.qcc',
'lessons/high-altitude-oxygen': 'o2.74c k12.g2w,11.g1k,17.e7j n5.ggn,14.2fp r25.xwe',
'lessons/high-altitude-pressurization': 'o2.x2j k21.xvm,13.tg6,23.gob n22.w24 r25.ude',
'lessons/human-factors': 'o2.vof k10.9dk,12.d1b,15.c6x,16.6io,29.o7u,51.ra1,40.b34 b3.m0o',
'lessons/national-airspace-system': 'o1.gv8 d5.17x,14.3bz k15.zas,14.3bz n10.g5q,13.m1q r42.bxl',
'lessons/night-operations': 'o2.fab d5.ghb k29.fam,32.zzy,42.g4l,36.wmj r43.is5,44.p5o',
'lessons/performance-limitations': 'o3.xxl d17.qej,8.75a s10.j9z k26.bwk,39.r7j,19.lk8 n37.fef r40.tcn,41.74a',
'lessons/principles-of-flight': 'o2.x0s d4.xhb,12.oqh k7.xnw,12.oqh,15.ikm,16.5du,18.wyn n26.i4m r32.a1k',
'lessons/runway-incursion': 'o3.wnj d22.hs1,14.hwm k11.exr,55.2wo,18.7yd,43.ic0,51.col n50.cvu',
'lessons/visual-scanning': 'o1.wzu d9.20p,17.lao k27.ilf,24.ra1,8.z9i n20.sll,14.8kg',
'lessons/weather': 'o3.o9m k147.tby,87.mo6,84.z3s,17.vh5,44.z0v,65.hyq,135.3ku n110.kpf',
'maneuvers/accelerated-stalls': 'o3.sz2 d17.nkf,21.0ye s16.2cn,17.nkf,20.zwf n25.oco e29.wk8',
'maneuvers/accelerated-stalls-pa44': 'o3.zds d18.dwb,23.0ye s17.2cn,18.dwb,21.5ol n27.oco e31.wk8',
'maneuvers/after-landing-parking-securing': 'o3.c5a d13.uf7,19.whe s19.whe,20.mbc,22.fnq,23.0fy n12.ack r25.4op',
'maneuvers/after-landing-parking-securing-pa44': 'o3.wiq d21.swz,14.0ny s25.njq,26.qqe r31.4op',
'maneuvers/approach-landing-inop-engine': 'o3.7dt d16.qbb,20.v0p s15.s0l,17.n77,19.tr9,20.v0p n24.qvc r25.u7v,26.g37',
'maneuvers/atc-clearances': 'o3.e98 d25.kov,11.3yq s20.jsa,21.jww,24.e6y,25.kov n26.nuy r27.j85',
'maneuvers/before-takeoff-check': 'o3.301 d15.d7h,24.61p s14.hph n16.rcy r28.j85',
'maneuvers/before-takeoff-check-pa44': 'o3.pts d16.aiy,22.aco s18.iys,25.uzj n17.hzp r29.iwz',
'maneuvers/chandelles': 'o3.oqs d24.ao1,22.ack s18.yhe,19.qb2,20.9dx,22.ack,25.w0i n27.3nm e30.che',
'maneuvers/change-of-airspeed': 'o3.b7k d19.0c1,22.23t s19.0c1,20.yii,23.19b n28.wku e32.9dl',
'maneuvers/checking-instruments-equipment': 'o3.4km d14.632,18.yfv s12.8yy,14.632 n6.kfa',
'maneuvers/circling-approach': 'o3.z8i d20.rq6,24.qi0 s16.lih,20.rq6,22.y8b,24.qi0 n28.oan e32.ju9',
'maneuvers/climbs-climbing-turns': 'o3.7ai d16.4hh,19.cug s14.efv,18.noy,19.cug n4.1bc e26.lvd',
'maneuvers/communications-light-signals': 'o3.nwo d11.1de,6.7ef s20.j09 n16.iyk r34.iu7',
'maneuvers/constant-rate-climbs-descents': 'o3.w3r d22.tit,21.eq9 s15.24c,16.y15,18.h9v,19.4hy,20.7hg,22.tit n26.ll9 e29.8eo',
'maneuvers/cross-controlled-stall': 'o3.nkp d19.tmj,11.duy s17.xru,18.lo8,19.tmj,21.cbj e28.b0k',
'maneuvers/departure-enroute-arrival': 'o3.rn8 d23.q5x,7.s5e s22.1e9,23.q5x,24.df5,25.vfc',
'maneuvers/descents-descending-turns': 'o3.bx4 d19.6m0,14.fd0 s15.nui,16.w1z,17.b6b,19.6m0 n9.69e e28.mku',
'maneuvers/diversion': 'o3.0oi d16.fwh,18.vf4 s13.dpn n25.qw4 r26.noh',
'maneuvers/eights-on-pylons': 'o3.o09 d23.28o,22.p22 s16.lsn,17.fw8,18.qpg,19.br6,20.ik8,22.p22 n25.6hs e29.lcc',
'maneuvers/elevator-trim-stall': 'o3.1y5 d21.2up,22.7qx s15.48u,16.yt1,17.fli,18.raf n24.loh e28.kxq',
'maneuvers/emergency-approach-landing': 'o3.3xf d22.hjl,14.zv8 s21.vym,23.rdk,24.khd n33.tl9 e36.hl4',
'maneuvers/emergency-descent': 'o3.nvx d22.c11,9.qhj s19.fis,20.m4h,23.njj n27.aaz r28.j85',
'maneuvers/emergency-descent-pa44': 'o3.xcu d23.04z,14.r6b s19.i11,20.cae,21.9my,24.aj2 n29.aaz r31.g4f',
'maneuvers/emergency-equipment-survival-gear': 'o3.ggi d32.pyz,26.dbr s11.ohc,19.42n,32.pyz,34.mzj r37.iu7',
'maneuvers/engine-failure-after-liftoff': 'o3.b70 d11.cyq,10.srf s18.nv8,19.tg0,20.zcp,21.a2i n24.2p0 r25.v0d',
'maneuvers/engine-failure-after-liftoff-pa44': 'o3.jh2 d7.5wx,4.zem s20.kz3,21.f5w n29.ukj r31.noh',
'maneuvers/engine-failure-takeoff-before-vmc': 'o3.8a8 d21.w0x,18.rcg s15.4l6,16.3d1,18.rcg n10.zkg r26.iu7',
'maneuvers/engine-starting': 'o3.agw d24.eo0,16.bbx s26.p6l n15.fzw r29.iu7',
'maneuvers/engine-starting-pa44': 'o3.es3 d29.wjs,22.bgm s17.hyu n21.j14 r33.s96',
'maneuvers/flight-characteristics-demo': 'o3.u6l d23.q9m,25.dlf s20.2rr,21.59h,22.hxd,23.q9m,25.dlf,26.soc n30.w0e r31.l2t,32.bij',
'maneuvers/flight-deck-management': 'o3.638 d21.zaj,14.v70 s19.os5 n6.nre r30.iu7',
'maneuvers/forward-slip': 'o3.7kn d20.50b,19.2j8 s20.50b,21.yjt n26.49m e32.vai',
'maneuvers/go-around': 'o3.xz6 d20.k0w,19.fo8 s19.fo8,20.k0w,25.fp6 n29.1vk e34.2hy',
'maneuvers/go-around-pa44': 'o3.pxj d18.gab,24.i5f s17.lbq,18.gab,19.1i5,23.fp6 n29.1vk e34.2hy',
'maneuvers/holding': 'o3.l4q d6.ol1,25.uj9,22.xre s22.xre,23.8as,24.uqz,25.uj9,26.trj,27.os6 n29.f9q e33.sha',
'maneuvers/ifr-aircraft-systems': 'o3.s3q d13.nru,27.fbv s13.nru,24.393,25.fh2 n22.u14 r29.pdn',
'maneuvers/ifr-logbook-entries': 'o3.ilg d8.x0m k8.x0m,14.qyd,20.geg n18.8cl',
'maneuvers/instr-constant-airspeed-climbs': 'o3.nnd d17.jrf,25.ttd s17.jrf,18.hqb,25.ttd n29.0up e36.t0b',
'maneuvers/instr-constant-airspeed-descents': 'o3.4zm d19.een,22.bga s14.1rm,19.een n25.qzq e31.fv4',
'maneuvers/instr-steep-turns': 'o3.370 d18.c0c,16.xts s16.xts,17.cwo,18.c0c,19.7kv n22.lnt e25.o03',
'maneuvers/instr-straight-and-level': 'o3.mqh d23.m5f,22.a6m s17.lof,23.m5f n25.udm e30.x26',
'maneuvers/instr-turns-to-headings': 'o3.d2j d18.gvy,20.8qs s18.gvy,20.8qs,23.wcz n26.7o6 e32.x26',
'maneuvers/instrument-flight-deck-check': 'o3.s4w d15.cvr,20.wqg s15.cvr,16.gl7,18.dk2,19.egd,20.wqg n8.0zh',
'maneuvers/intercept-tracking-dme-arc': 'o3.43s d29.zmr,26.huu s7.3t7,21.n9n,23.cd1,24.5bl,29.zmr,30.fks n36.9qn e39.wrf',
'maneuvers/landing-from-instrument-approach': 'o3.ttg d23.xjo,26.zor s23.xjo,24.fju,26.zor n29.by0 e33.2sy',
'maneuvers/lazy-eights': 'o3.s60 d26.gzy,22.4kj s17.4ww,18.hxq,19.qxf,20.53s,21.0nz,22.4kj n28.lag e32.k4g',
'maneuvers/level-turns': 'o3.bx4 d17.09k,20.fwz s16.1jd,17.09k,19.4vo,20.fwz n9.7ke e31.38d',
'maneuvers/loss-of-communications': 'o3.wqs d16.ejo,20.9sh k16.ejo,18.3dg n24.e6x r27.2h9',
'maneuvers/lost-procedures': 'o3.lzp d21.7ce,20.fnu s20.fnu,21.7ce,22.ais,23.0r7 r27.j85',
'maneuvers/maneuver-lesson': 'o3.aiy d21.5ow n15.938 r16.ejd',
'maneuvers/maneuvering-one-engine-inop': 'o3.3ma d17.m5w,26.k5l s21.tuu,22.75r,23.4re n31.9od r33.noh',
'maneuvers/missed-approach': 'o3.gi8 d19.dv6,14.8c4 s17.290,19.dv6,21.40h,22.idp n25.nir e29.lnc',
'maneuvers/navigation-systems-radar': 'o3.q1q d26.azr,17.ylb s23.y9c,25.6ee,26.azr,28.yr3 n11.mo0 r34.qi5',
'maneuvers/nonprecision-approach': 'o3.cez d16.tfg,25.px2,23.3it s19.1bq,23.3it,26.n5n n30.ykw e35.rl3',
'maneuvers/normal-approach-landing': 'o3.bji d20.vi1,22.eb9,28.oe2 s20.vi1,22.eb9,25.vel,26.0iy,27.grx,28.oe2 n30.xaa e35.jdl',
'maneuvers/normal-approach-landing-pa44': 'o3.caa d20.gun,22.eb9,25.w2z s20.gun,22.eb9,24.2ks,25.w2z,26.svz n29.xaa e34.jdl',
'maneuvers/normal-takeoff-climb': 'o3.j01 d25.qqa,22.pfy s19.rza,21.eyl,22.pfy,23.b8v,25.qqa,27.w92,30.n5e,32.oxe n35.yyw e40.bli',
'maneuvers/normal-takeoff-climb-pa44': 'o3.uwu d24.jmd,20.a21 s17.lhx,19.pag,20.a21,21.3lk,23.h4n,24.jmd,25.4rz,26.9kj,28.spz,29.j4t n31.g9h e36.0ps',
'maneuvers/oei-airspeeds-configurations-demo': 'o3.t00 d18.6q8,22.b5q,13.wh4 s18.6q8,19.ilw,20.eyh,21.o90,22.b5q n26.yrq r28.o32',
'maneuvers/oei-instrument-approach': 'o3.dhj d20.pts,25.l4m s19.690,20.pts,21.l2t,22.rmf n29.sag r30.yqr',
'maneuvers/oei-instrument-straight-turns': 'o3.96j d20.38l,21.3st s16.53q,17.m96 n25.a2d r26.edh',
'maneuvers/oei-performance': 'o3.r5p d20.qjq,8.4re n6.7xi,9.hlh r29.t60',
'maneuvers/partial-panel-approach': 'o3.3sm d24.y70,22.t94 s20.gk3,23.2ra,24.y70,26.lco n28.kbp e32.wrf',
'maneuvers/pilotage-dead-reckoning': 'o3.83s d21.wmy,20.tfo s21.wmy,22.x9g n26.yg7 r27.iu7',
'maneuvers/power-off-180': 'o3.ln3 d15.07r,14.7cw s14.7cw,15.07r,17.7hv,22.8c7 n24.7gl e28.w1a',
'maneuvers/power-off-stalls': 'o3.xkt d18.yf0,20.2ww s16.3so,17.hhs,18.yf0,20.2ww n24.sw1 e28.3tc',
'maneuvers/power-off-stalls-pa44': 'o3.k52 d18.gf7,21.b7a s17.lw4,18.gf7,21.b7a,22.o9g n26.kem e30.3tc',
'maneuvers/power-on-stalls': 'o3.sf8 d24.1be,28.tpa s23.t7t,24.1be,28.tpa n30.t4w e35.v7p',
'maneuvers/power-on-stalls-pa44': 'o3.ipp d23.nt6,24.ur2 s22.xei,23.nt6,24.ur2 n28.t4w e33.gfa',
'maneuvers/precision-approach': 'o3.nx7 d27.w0h,28.mes s23.tmz,24.fwb,25.25u,27.w0h,31.66n n33.eci e37.gza',
'maneuvers/preflight-assessment': 'o3.vko d19.5x9 s17.qdc,18.r9c n12.kql r33.noh',
'maneuvers/preflight-assessment-pa44': 'o3.dgi d11.uuk s19.jfh n12.kql r33.bir',
'maneuvers/radio-nav-instrument-reference': 'o3.jgq d16.vi8,24.nwe s23.nth,24.nwe,25.4iw,26.hyz n28.c0g',
'maneuvers/rectangular-course': 'o3.gsy d18.hb4,19.48h s15.gwt,16.wvg,19.48h n26.puj e30.lue',
'maneuvers/rectangular-course-pa44': 'o3.gsy d20.hb4,21.48h s17.dat,18.jgg,21.48h n30.puj e34.th0',
'maneuvers/s-turns': 'o3.vyx d18.prl,17.qkz s15.hk7,16.zaz,17.qkz,18.prl n25.0it e28.d02',
'maneuvers/s-turns-pa44': 'o3.uf8 d23.prl,22.txu s20.pkh,21.eb0,22.txu,23.prl,28.0uy n30.0it e33.d02',
'maneuvers/secondary-stall': 'o3.llg d23.y74,16.48u s16.48u,17.yt1,18.fel,19.yz8,20.ecl n25.loh e30.xge',
'maneuvers/short-field-landing': 'o3.6xw d18.5ul,21.em1 s17.vi1,18.5ul,19.qg5,21.em1,22.s5u n24.cl4 e29.0yx',
'maneuvers/short-field-landing-pa44': 'o3.6xw d19.pmx,22.kft s17.vi1,19.pmx,20.uzh,21.fly,22.kft,23.fet n25.cl4 e30.0yx',
'maneuvers/short-field-takeoff': 'o3.pkg d23.yyt,20.ran s18.9dt,20.ran,21.s8b,23.yyt,25.oxe n29.0tk e34.9o0',
'maneuvers/short-field-takeoff-pa44': 'o3.7tv d22.lhw,20.9pv s18.m0z,20.9pv,21.0qh,22.lhw,25.eei n29.0tk e34.9o0',
'maneuvers/slow-flight': 'o3.qf7 d24.kvg,23.4js s17.3pm,18.0ze,21.1xm,22.0yx,23.4js,24.kvg n27.m8o e33.wrt',
'maneuvers/slow-flight-pa44': 'o3.qf7 d23.3wy,24.vjx s18.q63,19.pel,21.kio,22.4v0,23.3wy,24.vjx n27.vb1 e34.wrt',
'maneuvers/soft-field-landing': 'o3.30c d17.hte,11.w2d s15.vi1,17.hte,18.re4,20.x6s,22.9ii n24.fvi e30.xdb',
'maneuvers/soft-field-takeoff': 'o3.app d17.jr3,10.ire s14.frc,15.pc8,19.mxs n23.4cz e28.489',
'maneuvers/spins': 'o3.c5m d17.hu0,15.drm s18.n3x n5.psn e33.grw',
'maneuvers/steep-spiral': 'o3.f2z d20.und,19.6o5 s18.644,19.6o5,20.und,22.va1 n24.da1 e27.95p',
'maneuvers/steep-turns': 'o3.i08 d15.fhe,14.rig s14.rig,15.fhe,18.fwz,19.95n n21.lnt e24.76u,25.k4s',
'maneuvers/steep-turns-pa44': 'o3.95t d19.p4l,18.tol s18.tol,19.p4l,22.fwz,23.95n,24.o4o n26.lnt e29.76u',
'maneuvers/straight-and-level': 'o3.bx4 d21.qij,23.nha s21.qij e29.1nd',
'maneuvers/systems-equipment-malfunctions': 'o3.63n d17.su1,8.lhs s8.lhs,11.i9z,13.ial n7.ejg r29.j85',
'maneuvers/systems-equipment-malfunctions-pa44': 'o3.ec9 d20.su1,12.h2p s8.62z n16.v61 r33.g4f',
'maneuvers/taxiing': 'o3.gg4 d25.7y7,34.amn s31.m90,34.amn n20.mff r36.j85',
'maneuvers/timed-turns-compass': 'o3.owv d18.oi3,6.qu1 s18.oi3,21.w1c,23.o0y n25.197 e28.wrf',
'maneuvers/traffic-patterns': 'o3.u1s d24.zg9,23.bd0,20.h1z s19.en8,20.h1z,23.bd0 n32.fvx',
'maneuvers/traffic-patterns-pa44': 'o3.u1s d24.zg9,23.c5w s19.eyl,20.2l9,21.wcm,23.c5w n34.fst',
'maneuvers/turns-around-a-point': 'o3.qnm d19.fot,21.0ze s16.s01,17.qub,18.2hj,19.fot,21.0ze n25.5qy e29.mou',
'maneuvers/turns-around-a-point-pa44': 'o3.u66 d20.fot,22.5mo s17.9fb,18.tv9,19.n3s,20.fot,22.5mo,25.jvx n27.5qy e31.mou',
'maneuvers/unusual-attitudes': 'o3.6qu d20.ctv,14.n9k s18.vjx,19.sya,21.liu n32.k3o e37.r3d',
'maneuvers/vmc-demo': 'o3.wm7 d25.5hs,8.pu9,7.h0m s19.sqr,21.f1q,22.8sc,24.9z9,25.5hs n27.lhb r28.iu7',
};
/* pictures that belong to an avionics or airplane maker, or to another company, are never printed */
const NOT_OURS = /garmin|piper|avidyne|foreflight|jeppesen|\bPOH\b|\bG1000\b|\bG3X\b|\bGNX\b|\bGFC\b|lycoming|hartzell/i;
/* a note with one of these (and every warning and POH note) stays with its steps or numbers, even when space is short */
const LIMIT = /\b(not|never|only|must|unless|except|until|limit\w*|maximum|minimum|prohibited|avoid|caution|warning|at least|do not|if in doubt|overrides|no (?:more|less|lower|higher|later|faster|slower))\b|<\s?[\d,]+\s?ft/i;
/* a big number that is a limit, a floor or a minimum; and boxes that only spell out a memory aid or a checklist */
const FLOOR = /\b(AGL|VO|VFE|VSSE|VMC\w?|max\w*|min\w*|only|not|never|limit|usable|no reserve)\b/i, AID = /CHE?APS|the 5 T's|C · ?H ·|memory aid|checklist/i;
/* the small line over a title, when it says for which case the steps are: "Landing configuration", "If a crosswind exists", "Task B" */
const CASE = /configuration\b(?!s)|\bclean\b|crosswind|^(?:Paragon )?(?:\w+ )?Tasks? [A-Z]\b|failure|remaining|cold engine|external power|partial panel|^zones? /i;
const forCase = el => { const k = el.querySelector('.kick'); return k ? [...k.childNodes].flatMap(n => n.textContent.split(/\s+·\s+/)).map(squash).filter(x => CASE.test(x)).map(x => x.replace(/\b(Tasks? [A-Z]) \d.*$/, '$1')).join(' · ') : ''; };
/* page and task numbers are not limits */
const CITE = /\([^)]*(?:AFH|PHAK|IFH|IPPH|AIM|ACS|PTS|POH|Fig)[^)]*\)|\b(?:AFH|PHAK|IFH|IPPH|AIM|ACS|PTS|POH|Paragon|step|steps|page|p\.|pp\.|Figure|Fig\.?)[\s\u00a0]*[\dA-Z][\w.‑–-]*|\b[KRS]\d\w?\b|\b(?:PA|CA|IR|AI|CFII)\.[IVX]+\.[A-Z][\w.]*/g;
const REF = /^\W*(?:paragon|acs|afh|phak|poh|aim|ifh|ipph|pts|(?:pa|ca|ai|ir)\.[ivx])(?!.*\d\s*(?:KIAS|KT|RPM|FT|°|%|NM|SEC|MIN|PSI)\b)/i;

const SRC = document.currentScript.src, CSS = new URL('../css/handout.css', SRC).href + new URL(SRC).search;
const ID = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).slice(-2).join('/');
const SITE = 'https://kyliansavary.github.io/', SVG = 'http://www.w3.org/2000/svg';
const body = document.body, wait = ms => new Promise(r => setTimeout(r, ms));
const $$ = (s, r) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const squash = s => s.replace(/[ \t\r\n]+/g, ' ').trim();
let L, host, root, page, back, reader = false, busy = false;

/* ---------- which slides ---------- */
const check = t => { let h = 7; for (const c of t.toLowerCase().replace(/[^a-z0-9]/g, '')) h = (h * 31 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0'); };
function picks() {
  const all = [...Array(L.total)].map((_, i) => check(L.title(i) || '')), P = {};
  for (const word of (PICK[ID] || '').split(' ').filter(Boolean)) {
    const [, part, list] = /^([a-z])(.*)$/.exec(word);
    P[part] = list.split(',').map(x => {
      const m = /^(i?)(\d+)(?:\.([a-z0-9]{3}))?(?::(\d+))?$/.exec(x); let i = +m[2] - 1;
      if (m[3] && all[i] !== m[3]) { // the slides moved: the same title nearest to the old place, or the old place if its title was reworded
        const near = all.map((c, j) => j).filter(j => all[j] === m[3]).sort((a, b) => Math.abs(a - i) - Math.abs(b - i));
        if (near.length) i = near[0];
      }
      return i >= 0 && i < L.total ? { i, img: !!m[1], nth: +(m[4] || 1) } : null;
    }).filter(Boolean);
  }
  return P;
}
function codes() {
  return `'${ID}': '` + (PICK[ID] || '').replace(/(\d+)(?:\.[a-z0-9]{3})?(?=[,: ]|$)/g, (m, n, at, all) => all[at - 1] === ':' ? m : `${n}.${check(L.title(n - 1) || '')}`) + `',`;
}

/* ---------- the words of a slide ---------- */
const DROP = 'aside,.tc-scope,.src,.kick,.pg,.acs,.num,div.tb,div.tab,div.ro,.spine,button,input,select,textarea,.ctl,canvas,svg,img,script,style,.ai,figure,.hud,h1,h2,.notes,[hidden],.wg,[data-out],.read[id],section>.hd';
const BLOCK = /^(DIV|P|UL|OL|DL|TABLE|H\d|SECTION|ARTICLE|BLOCKQUOTE|LI)$/;
const inline = n => /^(inline|none|contents)$/.test(getComputedStyle(n).display) || /^(B|STRONG|I|EM|SPAN|SUB|SUP|BR|A|SMALL|CODE|U|X-T|X-C|KBD)$/.test(n.nodeName) && !n.querySelector('div,p,li,table');
/* text with bold kept; pieces that stand on their own line on the slide are kept apart here */
function words(n) {
  let out = '';
  for (const c of n.childNodes) {
    if (c.nodeType === 3) { out += esc(c.data); continue; }
    if (c.nodeType !== 1 || c.matches(DROP)) continue;
    if (c.nodeName === 'BR') { out += ' '; continue; }
    if (c.dataset.to !== undefined && c.classList.contains('count')) { out += esc(c.dataset.to); continue; }
    const t = words(c), tag = c.nodeName, d = getComputedStyle(c).display;
    if (t.length < 60 && /^\W*(tap|click|drag)\b/i.test(t.replace(/<[^>]*>/g, ''))) continue; // "Tap a step"
    if (/^(B|STRONG)$/.test(tag)) out += d === 'inline' ? `<b>${t}</b>` : ` <b>${t}</b> `;
    else if (c.classList.contains('tg') && c.nextElementSibling && c.nextElementSibling.classList.contains('tg')) out += ` ${t.trim()} · `; // small tags side by side
    else if (/^(SUB|SUP)$/.test(tag)) out += `<${tag.toLowerCase()}>${t}</${tag.toLowerCase()}>`;
    else if (c.classList.contains('lb')) out += ` <b>${t.trim()}:</b> `;
    else if (c.classList.contains('co')) out += REF.test(t) ? ' ' : ` <em>${t.trim()}</em> `; // a line that only names the source is covered by Sources
    else out += /inline/.test(d) && d === 'inline' ? t : ` ${t} `;
  }
  return out;
}
const say = n => words(n).replace(/[ \t\r\n]+/g, ' ').replace(/<b>\s*<\/b>/g, '').replace(/ ([,.;:!?)])/g, '$1').trim();
/* what a slide says to the hand on the mouse, a caption of a picture that is not here, a line that only names a page: not for paper */
const TOUCH = /^\W*(tap|click|drag|swipe|hover|press start|pick (a type|the row)|run each)\b|^\W*fly it:/i, CAPTION = /^(figure|fig\.)\s*[\d-]+\.\s.*\b(PHAK|AIM|AFH|IFH)\b[^.]*(p\.[^.]*)?$/i;
const onlyRef = t => t.length < 110 && /^\W*((PHAK|AIM|AFH|IFH|IPPH|AIH|RMH|AC|ACS|14 CFR|49 CFR|PARAGON|(PA|CA|AI|IR|FI)\.[IVX]+\.)[\s\dA-Z.§·,()&–-])/.test(t) && !/[a-z]{3,}.*[.!?]$/.test(t) && !/\b(is|are|must|may|not|if|when|no)\b/.test(t);
const plain = h => h.replace(/<[^>]*>/g, '');
const one = (h, cls = '') => `<div class="ho-p ${cls}">${h}</div>`;

/* a slide as a list of {k: kind, h: html, t: text} in the order it is read */
function blocks(slide) {
  const out = [], add = (k, h) => { const t = plain(h).trim(); if (t) out.push({ k, h, t }); };
  const list = (n, ordered) => {
    let c = /counter-reset:\s*\w+\s+(\d+)/.exec(n.getAttribute('style') || ''), num = c ? +c[1] : 0;
    const items = [...n.children].filter(x => !x.matches(DROP));
    return items.map(x => {
      const st = x.getAttribute('style') || '', r = /counter-reset:\s*\w+\s+(\d+)/.exec(st), zero = /counter-increment:\s*\w+\s+0/.test(st);
      let h = say(x); if (!h) return '';
      if (ordered && !zero) num++;
      if (ordered) h = h.replace(new RegExp('^\\(?' + num + '[).]? '), '');
      const row = `<div class="ho-li"><i>${ordered ? (zero ? '' : num + '.') : '•'}</i><span>${h}</span></div>`;
      if (r) num = +r[1];
      return row;
    }).filter(Boolean);
  };
  const table = n => {
    const rows = $$('tr', n).map(r => '<tr>' + [...r.children].map(c => `<${c.nodeName === 'TH' ? 'th' : 'td'}${c.colSpan > 1 ? ` colspan="${c.colSpan}"` : ''}${c.rowSpan > 1 ? ` rowspan="${c.rowSpan}"` : ''}>${say(c).replace(/^●\s*/, '')}</${c.nodeName === 'TH' ? 'th' : 'td'}>`).join('') + '</tr>');
    return `<table class="ho-t">${rows.join('')}</table>`;
  };
  const title = n => { const t = n.querySelector(':scope>h3,:scope>h4,:scope>.lbl,:scope>.k,:scope>b:first-child'); return t && !t.matches('b') ? t : null; };
  const boxed = (n, k) => {
    const hd = title(n), h = hd ? say(hd).replace(/[.:]$/, '') : '';
    const no = h && [...n.children].find(x => !x.matches(DROP)), num = no && (no.dataset.to || no.textContent.trim()), own = no && no !== hd && /^(\d{1,2}|[A-Z])$/.test(num) ? no : null; // the big number or letter on a card goes with its name
    const inner = []; walk(n, inner, [hd, own]);
    const txt = inner.map(b => /^(list|steps|table)$/.test(b.k) ? b.h : `<span>${b.h}</span>`).join(' ');
    if (plain(txt).trim() || h) add(k, (h ? `<b>${own ? num + ' · ' : ''}${h}${/[?!]$/.test(h) ? '' : '.'}</b> ` : '') + txt);
  };
  function walk(n, sink = out, skip = []) {
    let run = document.createElement('span'), src = [];
    const flush = () => { const h = say({ childNodes: src }); if (plain(h).trim()) para(h, sink); src = []; };
    for (const c of n.childNodes) {
      if (skip.includes(c)) continue;
      if (c.nodeType === 3) { src.push(c); continue; }
      if (c.nodeType !== 1 || c.matches(DROP)) continue;
      const cl = c.classList, put = (k, h) => { const t = plain(h).trim(); if (t) sink.push({ k, h, t }); };
      const box = k => { const was = out.length; boxed(c, k); if (sink !== out) sink.push(...out.splice(was)); };
      if (inline(c) && !c.querySelector('table,ul,ol')) { src.push(c); continue; }
      flush();
      if (c.nodeName === 'TABLE') put('table', table(c));
      else if (cl.contains('poh-list')) { // checklist lines of the POH: item, dots, action
        const hd = c.querySelector(':scope>h4,:scope>h3'), lines = [...c.children].filter(x => x !== hd && !x.matches(DROP)).map(x => { const q = [...x.children]; return q.length === 3 && q[1].nodeName === 'I' && !q[1].textContent.trim() ? `${say(q[0])} … ${say(q[2])}` : say(x); }).filter(Boolean);
        put('p', (hd ? `<b>${say(hd)}.</b> ` : '') + lines.join(' · '));
      }
      else if (cl.contains('proc')) put('steps', list(c, true).join(''));
      else if (c.nodeName === 'OL' || c.nodeName === 'UL') { const li = list(c, c.nodeName === 'OL'); if (li.length) put(c.nodeName === 'OL' ? 'steps' : 'list', li.join('')); }
      else if (cl.contains('er')) { const h = c.querySelector('h4,h3'), ps = $$('p', c); put('err', `<b>${h ? (x => x + (/[.?!][”"]?$/.test(x) ? '' : '.'))(say(h).replace(/^\d+\s*·\s*/, '').replace(/:$/, '')) : ''}</b> ` + ps.map(p => say(p)).join(' ')); }
      else if (cl.contains('call')) box(cl.contains('warn') || cl.contains('rd') ? 'warn' : cl.contains('poh') ? 'poh' : 'note');
      else if (cl.contains('stat')) { const v = c.querySelector('.v'), k = c.querySelector('.k'), s = c.querySelector('.s2'); if (v && k) put('stat', `<b>${say(v).replace(/([\d°%G¼½¾])([A-Za-z]{2,})/g, '$1 $2')}</b> ${say(k)}${s ? ': ' + say(s) : ''}`); else box('note'); }
      else if (cl.contains('el') && c.querySelector('.x')) put('row', `<b>${say(c.querySelector('.c') || document.createElement('i'))}</b> ${say(c.querySelector('.x'))}`);
      else if (cl.contains('card') || cl.contains('panel') || cl.contains('tile') || cl.contains('paper')) box(cl.contains('rd') ? 'warn' : 'card');
      else if (/^H[345]$/.test(c.nodeName) && c.nextElementSibling && /^[UO]L$/.test(c.nextElementSibling.nodeName)) put('p', `<b>${say(c)}</b>`); // the name of a list stays, also when it is only a rule number
      else if ([...c.children].some(x => !x.matches(DROP) && !inline(x))) walk(c, sink);
      else para(say(c), sink);
    }
    flush();
  }
  function para(h, sink) {
    const t = plain(h).trim(); if (!t || (t.length < 90 && TOUCH.test(t)) || CAPTION.test(t)) return;
    if (/^SOURCES?\b|^SOURCE(?=[A-Z])/.test(t)) { out.src = (out.src ? out.src + ' · ' : '') + t.replace(/^SOURCES?(?![a-z])\s*/, ''); return; }
    if (onlyRef(t)) return;
    sink.push({ k: 'p', h, t });
  }
  walk(slide);
  /* a short label joins what it names; the label or number of a gauge that is not here goes */
  const label = b => b && b.k === 'p' && b.t.length < 46 && !/[.!?:;]$/.test(b.t), gauge = b => /^[\d.,\s°%A-Z\/–—-]*[CF]?$/.test(b.t);
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i].k === 'card' && out[i].t.length < 46 && gauge(out[i])) { out.splice(i, 1); continue; }
    if (!label(out[i]) || (/^<b>/.test(out[i].h) && out[i + 1] && /^(list|steps)$/.test(out[i + 1].k))) continue; const next = out[i + 1];
    if (next && next.k === 'p' && !label(next) && !next.joined && !/^\d/.test(out[i].t)) { next.h = `<b>${plain(out[i].h)}.</b> ${next.h}`; next.t = plain(next.h); next.joined = true; out.splice(i, 1); }
    else if (next && /^(list|steps|table)$/.test(next.k)) out[i].h = `<b>${plain(out[i].h)}</b>`;
    else if (gauge(out[i])) out.splice(i, 1);
  }
  return out;
}

/* ---------- the drawing: every colour turned over for white paper, still as lines, not as a picture ---------- */
const rgba = c => { const m = /rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+%?))?\)/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : /%/.test(m[4]) ? parseFloat(m[4]) / 100 : +m[4]] : null; };
function flip(c, kind) {
  const v = rgba(c); if (!v || v[3] === 0) return c;
  const [r, g, b] = v.map(x => x / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  let L2, S2 = s, a = v[3];
  if (kind === 'text') L2 = l < .3 ? .97 : Math.min(1 - l, .3);
  else if (l < .3) { L2 = kind === 'stroke' ? .62 : 1 - l * .55; S2 = s * .35; }
  else if (s < .3) { L2 = Math.max(0, 1 - l); if (a < 1) a = Math.min(1, a * 2); }
  else L2 = kind === 'big' && a > .5 ? .8 : kind === 'big' ? Math.max(.4, 1 - l) : Math.min(1 - l, .36);
  return `hsl(${Math.round(h * 60)} ${Math.round(S2 * 100)}% ${Math.round(L2 * 100)}% / ${+a.toFixed(3)})`;
}
const PROPS = ['stroke-width', 'stroke-linecap', 'stroke-linejoin', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'font-family', 'font-size', 'font-weight', 'font-style', 'marker-end', 'marker-start', 'marker-mid', 'fill-rule', 'clip-path', 'text-transform', 'transform-origin', 'transform-box'];
function paint(src, dst, area) {
  if (src.nodeType !== 1) return;
  if (/^(animate|animateTransform|animateMotion|set|title|desc|script|style)$/i.test(src.nodeName)) { dst.remove(); return; }
  const cs = getComputedStyle(src), st = src.getAttribute('style') || '', keep = {}, cls = src.classList, name = src.nodeName;
  if (name === 'stop') { dst.setAttribute('stop-color', flip(cs.stopColor, 'big')); dst.removeAttribute('style'); return; }
  const isText = /^(text|tspan)$/.test(name);
  if (name !== 'svg') {
    let big = false;
    if (name === 'rect') big = (+src.getAttribute('width') || 0) * (+src.getAttribute('height') || 0) > area * .012;
    else if (name === 'ellipse' || name === 'circle') big = Math.pow(+src.getAttribute('r') || +src.getAttribute('rx') || 0, 2) * 3 > area * .012;
    else if (/^(path|polygon)$/.test(name)) { try { const b = src.getBBox(); big = b.width * b.height > area * .03; } catch (e) { /* not drawn */ } }
    if (cs.fill !== 'none') keep.fill = /^url/.test(cs.fill) ? cs.fill : flip(cs.fill, isText ? 'text' : big ? 'big' : 'fill');
    else keep.fill = 'none';
    if (cs.stroke !== 'none') keep.stroke = /^url/.test(cs.stroke) ? cs.stroke : flip(cs.stroke, 'stroke'); else keep.stroke = 'none';
    keep.color = flip(cs.color, 'fill');
    PROPS.forEach(p => { const v = cs.getPropertyValue(p); if (v && v !== 'none' && v !== 'normal') keep[p] = v; });
    if (src.getAttribute('visibility') === 'hidden' || /display:\s*none/.test(st)) keep.display = 'none';
    ['fill-opacity', 'stroke-opacity'].forEach(p => { if (cs.getPropertyValue(p) !== '1') keep[p] = cs.getPropertyValue(p); });
    // the running animation hides parts and draws dashes: take what the author wrote, not what is on the screen now
    const op = src.getAttribute('opacity') || (!/\b(b|step|fly|draw)\b/.test(src.getAttribute('class') || '') && (/(?:^|;)\s*opacity:\s*([\d.]+)/.exec(st) || [])[1]);
    if (op && op !== '0') keep.opacity = op;
    const dash = src.getAttribute('stroke-dasharray') || (/\b(draw|trail)\b/.test(src.getAttribute('class') || '') ? '' : cs.strokeDasharray);
    if (dash && dash !== 'none') keep['stroke-dasharray'] = dash;
    if (dst.dataset && dst.dataset.to !== undefined && cls.contains('count')) dst.textContent = dst.dataset.to;
  }
  if (isText && /mono/i.test(keep['font-family'] || '')) keep['font-family'] = 'Barlow, sans-serif'; // narrower: the label stays clear of the lines beside it
  if (isText) { keep.stroke = 'none'; delete keep['stroke-width']; } // the dark edge around a label is not wanted on white
  if (name !== 'svg' && $$(':scope>animateMotion', src).length) { dst.remove(); return; } // it only makes sense while it moves
  if (name === 'use' && cls.contains('fly')) place(src, dst);
  if (name === 'g' && cls.contains('ac')) { // the airplane that flies along the route in the other slide engine
    const way = src.ownerSVGElement.querySelector('.route'); if (!way) { dst.remove(); return; }
    const len = way.getTotalLength(), a = way.getPointAtLength(len * .6 - 2), c = way.getPointAtLength(len * .6 + 2), g = Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI;
    dst.setAttribute('transform', `translate(${c.x} ${c.y}) rotate(${g + (src.querySelector('[href="#acSide"]') ? 0 : 90)})`);
  }
  const kids = [...src.childNodes], copies = [...dst.childNodes];
  for (const a of ['class', 'style', 'stroke-dasharray', 'opacity']) dst.removeAttribute(a);
  for (const k in keep) dst.style.setProperty(k, keep[k]);
  kids.forEach((k, i) => paint(k, copies[i], area));
}
function place(u, copy) { // a flying airplane stops where it is easy to see
  try {
    const p = u.ownerSVGElement.querySelector(u.dataset.path), len = p.getTotalLength(), at = u.dataset.loop !== undefined ? len * .35 : len;
    const a = p.getPointAtLength(Math.max(0, at - 1)), c = p.getPointAtLength(at), g = Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI;
    copy.setAttribute('transform', `translate(${c.x} ${c.y}) rotate(${g + (u.dataset.side !== undefined ? 0 : parseFloat(u.dataset.rot ?? 90))}) scale(${parseFloat(u.dataset.scale || 1)})`);
  } catch (e) { copy.remove(); }
}
function drawing(svg) {
  const vb = (svg.getAttribute('viewBox') || '').split(/[ ,]+/).map(Number); if (vb.length !== 4) return null;
  const out = svg.cloneNode(true); paint(svg, out, vb[2] * vb[3]);
  const defs = document.createElementNS(SVG, 'defs'), seen = new Set($$('[id]', out).map(x => x.id));
  for (let again = true; again;) { // shapes and arrowheads kept elsewhere on the page come along
    again = false;
    const text = new XMLSerializer().serializeToString(out) + new XMLSerializer().serializeToString(defs);
    for (const m of text.matchAll(/(?:url\((?:&quot;|["'])?[^)#]*#|href="#)([\w-]+)/g)) {
      if (seen.has(m[1])) continue; seen.add(m[1]);
      const from = document.getElementById(m[1]); if (!from) continue;
      const c = from.cloneNode(true); paint(from, c, vb[2] * vb[3]);
      if (from.closest('defs') && from.nodeName === 'g') c.style.removeProperty('color'), c.style.setProperty('fill', 'currentColor'), $$('*', from).forEach((e, i) => { if (e.nodeName !== 'circle' || !e.getAttribute('fill')) { const t = $$('*', c)[i]; if (!e.getAttribute('fill')) t.style.removeProperty('fill'); if (/currentColor/i.test(e.getAttribute('stroke') || '')) t.style.setProperty('stroke', 'currentColor'); } });
      defs.append(c); again = true;
    }
  }
  out.innerHTML = out.innerHTML.replace(/url\((?:&quot;|["'])?[^)#]*#([\w-]+)(?:&quot;|["'])?\)/g, 'url(#$1)');
  out.prepend(defs);
  ['class', 'style', 'width', 'height', 'id'].forEach(a => out.removeAttribute(a));
  out.setAttribute('class', 'ho-draw'); out.setAttribute('role', 'img'); out.setAttribute('aria-label', 'Drawing from the lesson');
  return { node: out, w: vb[2], h: vb[3], vb };
}
function picture(slide) {
  for (const im of $$('img', slide)) {
    const f = im.closest('figure'), cap = f && f.querySelector('figcaption'), about = (im.alt || '') + ' ' + (cap ? cap.textContent : '') + ' ' + im.src.split('/').pop();
    if (NOT_OURS.test(about) || !/FAA|AFH|PHAK|IFH|IPPH|AIM|AIH|Figure/i.test(about)) continue;
    const n = document.createElement('img'); n.src = im.src; n.alt = im.alt; n.className = 'ho-img';
    return { node: n, w: im.naturalWidth || 4, h: im.naturalHeight || 3, cap: cap ? say(cap) : '', img: true };
  }
  return null;
}

/* a label must be readable on what lies under it now, and a line that crosses it stops at an edge in the colour of the ground */
function contrast(svg) {
  const lum = c => { const v = rgba(c); return v ? [.2126, .7152, .0722].reduce((s, k, i) => { const x = v[i] / 255; return s + k * (x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); }, 0) : 1; };
  const mix = (c, under, a) => under.map((u, i) => u * (1 - a) + c[i] * a), rgb = c => `rgb(${c.map(Math.round).join(' ')})`;
  const all = $$('text,rect,circle,ellipse,path,polygon', svg).filter(n => !n.closest('defs,marker,symbol'));
  all.forEach((n, at) => {
    if (n.nodeName !== 'text' || !n.textContent.trim()) return;
    const b = n.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; let under = 1, ground = [255, 255, 255];
    for (let i = 0; i < at; i++) {
      const s = all[i]; if (s.nodeName === 'text') continue;
      const cs = getComputedStyle(s), v = rgba(cs.fill); if (!v) continue;
      const p = new DOMPoint(x, y).matrixTransform(s.getScreenCTM().inverse()); if (!s.isPointInFill(p)) continue;
      const a = v[3] * parseFloat(cs.fillOpacity) * parseFloat(cs.opacity); under = under * (1 - a) + lum(cs.fill) * a; ground = mix(v, ground, a);
    }
    [n, ...$$('tspan', n)].forEach(q => { const l = lum(getComputedStyle(q).fill), hi = Math.max(l, under), lo = Math.min(l, under); if ((hi + .05) / (lo + .05) < 4.5) q.style.setProperty('fill', under > .18 ? '#000' : '#fff');
      for (const [k, x] of [['stroke', rgb(ground)], ['stroke-width', parseFloat(getComputedStyle(q).fontSize) * .3 + 'px'], ['stroke-linejoin', 'round'], ['paint-order', 'stroke']]) q.style.setProperty(k, x); });
  });
  /* labels last, so that nothing is drawn over them */
  const root = svg.getScreenCTM().inverse();
  all.filter(n => n.nodeName === 'text' && !n.querySelector('textPath')).forEach(n => {
    for (let q = n.parentNode; q !== svg; q = q.parentNode) { const cs = getComputedStyle(q); if (cs.opacity !== '1' || cs.clipPath !== 'none' || cs.display === 'none') return; }
    const m = root.multiply(n.getScreenCTM()); n.style.setProperty('transform', 'none'); n.style.removeProperty('transform');
    n.setAttribute('transform', `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(v => +v.toFixed(4)).join(' ')})`); svg.append(n);
  });
}

/* ---------- read the slides ---------- */
async function slide(i) { // some engines hold only the slide on the screen
  let el = L.el(i);
  if (el && el.textContent.trim()) return el;
  L.go(i);
  for (let t = 0; t < 40; t++) { await wait(60); el = L.el(i); if (el && el.isConnected && L.cur() === i && el.textContent.trim()) break; }
  await wait(260);
  return L.el(i);
}
async function gather() {
  const P = picks(), at = L.cur(), saved = 'slp:pos:' + ID, S = {};
  let place = null; try { place = localStorage.getItem(saved); } catch (e) { /* private window */ }
  const need = [...new Set(Object.values(P).flat().map(x => x.i))].sort((a, b) => a - b), D = P.d || [], figs = [];
  let codesOf = [], air = '', books = '';
  for (const i of need) {
    const el = await slide(i); if (!el) continue;
    S[i] = { i, title: L.title(i), when: forCase(el), b: blocks(el), src: '' };
    S[i].src = [...$$('.src', el).map(x => say(x).replace(/<\/?b>/g, '')), S[i].b.src].filter(Boolean).join(' · ');
    if (!S[i].src) S[i].src = [...String(L.notes(i) || '').matchAll(/\bReferences?: ([^<]*?)\.?\s*(?=<|$)/g)].map(m => m[1].replace(/;\s+/g, ' · ')).join(' · '); // Weather names its books in the notes
    if ((P.b || []).some(x => x.i === i)) books = $$('li', el).map(say).filter(x => /handbook|manual|FAA-|CFR|\bAC \d/i.test(x)).join(' · ');
    for (const one of D.filter(x => x.i === i)) {
      const all = $$('svg', el).filter(s => !s.parentElement.closest('svg') && !s.closest('.kick,button,.pg,.src,.spine'));
      const big = all.filter(s => { const v = (s.getAttribute('viewBox') || '').split(/[ ,]+/); return v[2] * v[3] > 30000; });
      const fig = one.img ? picture(el) : drawing(big[one.nth - 1] || big[0] || all[0] || document.createElement('i'));
      if (fig) { fig.i = i; figs[D.indexOf(one)] = fig; }
    }
  }
  const meta = document.getElementById('deck-meta');
  if (meta) { try { const m = JSON.parse(meta.textContent); codesOf = m.codes || []; air = m.aircraft || ''; } catch (e) { /* no codes */ } }
  const row = (window.LESSON_MAP || {})[ID];
  if (!codesOf.length && row) codesOf = row[1].split(' ').map(c => c.replace(/^CFII\./, 'CFII ').replace(/^AI\./, 'AI.'));
  if (L.cur() !== at) { L.go(at); try { place === null ? localStorage.removeItem(saved) : localStorage.setItem(saved, place); } catch (e) { /* private window */ } }
  return { P, S, figs: figs.filter(Boolean), codes: codesOf, air, books, name: row ? row[0] : (L.title(0) || document.title.split('·')[0]).trim() };
}

/* ---------- lay it out: add whole parts while they fit ---------- */
const HI = { warn: 'ho-warn', note: 'ho-note', poh: 'ho-note', err: 'ho-err' };
const html = b => b.k === 'list' || b.k === 'steps' ? `<div class="ho-list">${b.h}</div>` : b.k === 'table' ? b.h
  : b.k === 'warn' ? `<div class="ho-p ho-warn"><strong>Warning</strong> ${b.h}</div>` : `<div class="ho-p ${HI[b.k] || ''}">${b.h}</div>`;
const lay = list => { // big numbers that stood side by side on the slide share a line
  let out = '', run = [];
  const flush = () => { if (run.length) out += `<div class="ho-p">${run.map(b => `<span class="ho-st">${b.h}</span>`).join(' · ')}</div>`; run = []; };
  list.forEach(b => { if (b.k === 'stat') run.push(b); else { flush(); out += html(b); } }); flush();
  return out;
};
const ranges = a => { const r = []; a.forEach(n => { const l = r[r.length - 1]; if (l && l[1] === n - 1) l[1] = n; else r.push([n, n]); }); return r.map(([x, y]) => x === y ? x : `${x}–${y}`).join(', '); };
function sources(list) { // "p. 10-3" belongs to the book named before it, so they stay together
  const seen = new Set(), out = [];
  for (const s of list) {
    const parts = []; s.replace(/^\s*(SOURCES?|Sources?)(?![a-z])\s*:?\s*/, '').split(/\s+·\s+/).forEach(x => { x = x.trim(); if (!x) return; if (parts.length && /^(pp?\.|§|¶|fig|table|chapter|ch\.|\d|and |step|task)/i.test(x)) parts[parts.length - 1] += ' · ' + x; else parts.push(x); });
    for (let p of parts) if (!p.includes('@') && !/Savary Lesson Plans|illustrative|^(CFI |CFII )?ACS (PA|CA|AI|IR)\.[IVX]/i.test(plain(p)) && !/(drawing|drawn|curve|diagram|chart plotted|illustration)s?\b.*(savary|this lesson|computed|=)|^drawings?\b/i.test(plain(p)) && !seen.has(plain(p))) { seen.add(plain(p)); out.push(p); }
  }
  const books = new Map(); // name each book once, then its pages
  out.forEach(p => {
    const m = /^(AFH|PHAK|IFH|IPPH|AIM|AIH|RMH|Paragon Standards Manual [^,(]*?V1\.\d|Paragon [^,(]*?V1\.\d|Paragon|(?:PA-28-181 |PA-44-180 |Seminole |P100i )?POH(?: VB-\d+)?|FAA-S-ACS-\w+|FAA-S-8081-\w+)(?: FAA-H-[\d-]+\w?)?[, ]*(.*)$/.exec(p);
    const key = m ? m[1].replace(/^(PA-28-181 |PA-44-180 |Seminole |P100i )?POH.*/, 'POH').replace(/^Paragon.*/, 'Paragon') : p;
    if (!books.has(key)) books.set(key, [p]); else if (m[2]) books.get(key).push(m[2]);
  });
  return [...books.values()].map(a => a.join('; '));
}

function compose(G) {
  const { P, S } = G, used = new Set(), of = p => (P[p] || []).map(x => S[x.i]).filter(Boolean);
  const limit = page.clientHeight - parseFloat(getComputedStyle(page).paddingTop) - parseFloat(getComputedStyle(page).paddingBottom);
  const obj = of('o')[0], nums = of('n'), steps = of('s'), points = of('k').filter(s => s.b.length), errs = of('e'), risks = of('r');
  const said = obj && obj.b.map(b => /[“"]?To determine\b[^”"]*?\b(?:instruction|rules|skills)\.[”"]?|[“"]?To determine\b.*?[”"] the eight elements\./i.exec(b.t.replace(/^&quot;|&quot;/g, '"'))).find(Boolean); // the ground lessons quote the FAA objective in full
  const plan = obj && /objective|lesson plan/i.test(obj.title);
  const objBlock = said ? { k: 'p', h: esc(said[0].replace(/^"|"$/g, '')), t: said[0] } : obj && (obj.b.find(b => b.k === 'p' && b.t.length > 40) || obj.b.find(b => b.k === 'note' && b.t.length < 420) || obj.b.find(b => b.k === 'list'));
  /* what must travel with a slide, and what may stay behind */
  const main = { s: ['steps', 'list', 'table'], k: ['p', 'steps', 'list', 'table', 'card', 'note', 'poh', 'row', 'stat', 'warn', 'err'], n: ['table', 'stat'] };
  const cut = (s, part, all) => {
    const has = s.b.some(b => main[part].includes(b.k));
    return s.b.filter(b => !has || main[part].includes(b.k) || b.k === 'warn' || b.k === 'poh' || (part === 's' && b.k === 'card' && !AID.test(b.t)) || (b.k === 'stat' ? part === 's' && FLOOR.test(b.t) : LIMIT.test(b.t.replace(CITE, ''))) || all);
  };
  const st = { steps: 0, points: 0, nums: 0, errs: 0, risks: 0, all: false, draw: 0, where: 'top', tableSide: false };
  const errItems = errs.flatMap(s => s.b.filter(b => b.k === 'err').map(b => ({ s, b }))), riskItems = risks.flatMap(s => s.b.filter(b => /row|card|p|list|warn|table/.test(b.k)).map(b => ({ s, b })));
  const group = (s, part, all) => `<div class="ho-g"><h3><span>${s.i + 1}</span>${esc(s.title)}${part === 's' && s.when ? ` <small>${esc(s.when)}</small>` : ''}</h3>${lay(cut(s, part, all))}</div>`;
  const some = (n, all) => n < all ? ` <small>${n} of ${all}; the rest are in the lesson</small>` : '';

  let height = 0;
  function draw(lines) {
    used.clear();
    const mark = s => used.add(s.i);
    if (obj) mark(obj);
    const side = [], full = [];
    if (obj) side.push(`<div class="ho-obj"><div class="ho-p"><h2 class="ho-in">Objective</h2> ${said ? objBlock.h : plan ? '' : `<b>${esc(obj.title)}${/[.?!]$/.test(obj.title) ? '' : '.'}</b>`}</div>${objBlock && !said ? html({ ...objBlock, k: objBlock.k === 'list' ? 'list' : 'p' }) : ''}</div>`);
    const N = nums.slice(0, st.nums); N.forEach(mark);
    if (N.length) (st.tableSide ? side : full).push(`<h2${/^<div class="ho-p">/.test(lay(cut(N[0], 'n', st.all))) ? ' class="ho-in"' : ''}>Numbers and limits</h2> ` + N.map(s => `<div class="ho-g">${lay(cut(s, 'n', st.all))}</div>`).join(''));
    let fig = '';
    if (G.fig && st.draw) { used.add(G.fig.i); fig = `<figure class="ho-fig" style="width:${st.draw}px"><div class="ho-slot"></div><figcaption>${G.fig.cap || esc(S[G.fig.i].title)} <small>Slide ${G.fig.i + 1}</small></figcaption></figure>`; }
    const K = steps.slice(0, st.steps), Q = points.slice(0, st.points); K.forEach(mark); Q.forEach(mark);
    const left = steps.slice(st.steps).map(s => s.i + 1);
    const E = errItems.slice(0, st.errs), R = riskItems.slice(0, st.risks); [...E, ...R].forEach(x => mark(x.s));
    const every = [...Array(L.total).keys()].filter(i => !used.has(i) && i > 1).map(i => i + 1);
    const src = sources([obj, ...N, ...K, ...Q, ...E.map(x => x.s), ...R.map(x => x.s), G.fig && st.draw ? S[G.fig.i] : null].filter((s, i, a) => s && a.indexOf(s) === i).sort((a, b) => a.i - b.i).map(s => s.src).concat(G.books || []));
    const wide = (h, b) => b ? `<section>${h}<div class="ho-cols">${b}</div></section>` : '';
    page.innerHTML = `<header><h1>${esc(G.name)}</h1><p>${G.codes.map(c => `<span>${esc(c)}</span>`).join(' ')}${G.air ? ` <span>${esc(G.air)}</span>` : ''}</p></header>
      <div class="ho-top"><div class="ho-side">${side.join('')}</div>${st.where === 'top' ? fig : ''}</div>${st.where === 'wide' ? fig : ''}
      ${full.length ? `<section>${full.join('')}</section>` : ''}
      ${wide('<h2>Key steps' + (left.length ? ` <small>Not the whole procedure: it goes on in the lesson, slide${left.length > 1 ? 's' : ''} ${ranges(left)}</small>` : '') + '</h2>', K.length && st.where === 'col' ? fig + K.map(s => group(s, 's', st.all)).join('') : K.map(s => group(s, 's', st.all)).join(''))}
      ${wide('<h2>Key points</h2>', (!K.length && st.where === 'col' ? fig : '') + Q.map(s => group(s, 'k', true)).join(''))}
      ${wide(`<h2>Common errors and fixes${some(E.length, errItems.length)}</h2>`, E.map(x => html({ ...x.b, k: 'err' })).join(''))}
      ${wide(`<h2>Risks and how to manage them${some(R.length, riskItems.length)}</h2>`, R.map(x => html(x.b)).join(''))}
      <section class="ho-notes"><div class="ho-line"><b>Notes</b></div>${'<div class="ho-line"></div>'.repeat(lines - 1)}</section>
      <footer>
      ${src.length ? `<div><b>Sources:</b> ${src.join(' · ')}</div>` : ''}
      <div><b class="ho-poh">Use the POH in your airplane.</b> ${every.length ? `<b>More in the lesson:</b> the slides numbered above, and slides ${ranges(every)}${!N.length && nums.length ? ` (numbers and limits: ${ranges(nums.map(s => s.i + 1))})` : ''}${!E.length && errs.length ? ` (common errors and fixes: ${ranges(errs.map(s => s.i + 1))})` : ''} · ` : ''}<b>${esc(SITE.replace('https://', '') + ID)}/</b> · printed ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div></footer>`;
    if (fig) {
      const n = G.fig.node; page.querySelector('.ho-slot').replaceWith(n);
      if (!G.fig.img && !G.fig.fitted) { // labels that run past the edge of the drawing on the slide must not run into the words here
        G.fig.fitted = true;
        try { // cut the empty border, keep labels that run a little past the edge
          const v = G.fig.vb, far = .25, box = $$('text,path,rect,circle,ellipse,line,polyline,polygon,use', n).filter(e => !e.closest('defs')).map(e => {
            const q = e.getBBox(), m = n.getScreenCTM().inverse().multiply(e.getScreenCTM()), P = [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
            const X = P.map(p => p[0]), Y = P.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
          }).filter(q => q.every(isFinite) && q[2] - q[0] + q[3] - q[1] > 0);
          const x = Math.max(v[0] - v[2] * far, Math.min(...box.map(q => q[0])) - 8), y = Math.max(v[1] - v[3] * far, Math.min(...box.map(q => q[1])) - 8), r = Math.min(v[0] + v[2] * (1 + far), Math.max(...box.map(q => q[2])) + 8), d = Math.min(v[1] + v[3] * (1 + far), Math.max(...box.map(q => q[3])) + 8);
          const m = n.getCTM(); G.fig.min = Math.min(...$$('text', n).filter(t => t.textContent.trim()).map(t => { const c = t.getCTM(); return parseFloat(getComputedStyle(t).fontSize) * Math.hypot(c.a, c.b) / Math.hypot(m.a, m.b); }));
          if (!isFinite(G.fig.min)) G.fig.min = 0;
          contrast(n);
          n.setAttribute('viewBox', `${x} ${y} ${r - x} ${d - y}`); G.fig.w = r - x; G.fig.h = d - y; } catch (e) { /* keep the slide's own frame */ }
      }
    }
    height = [...page.children].reduce((h, n) => h + n.offsetHeight + (n.nodeName === 'FOOTER' ? 0 : parseFloat(getComputedStyle(n).marginTop) || 0) + (parseFloat(getComputedStyle(n).marginBottom) || 0), 0);
    return height <= limit && page.scrollWidth <= page.clientWidth + 1;
  }
  const LINES = 2, tryIt = change => { const old = { ...st }; Object.assign(st, change); if (draw(LINES)) return true; Object.assign(st, old); return false; };
  G.figs.forEach(f => { G.fig = f; st.draw = 300; draw(LINES); st.draw = 0; }); G.fig = null; // once each, to learn their true size
  draw(LINES);
  /* most important first */
  for (let n = 1; n <= nums.length; n++) if (!tryIt({ nums: n })) break;
  for (let n = 1; n <= steps.length; n++) if (!tryIt({ steps: n })) break;
  if (st.steps < steps.length) tryIt({ steps: steps.length, nums: 0 }); // the whole procedure comes before the numbers table; the footer sends the reader to the table
  const place1 = () => { for (const f of G.figs) {
    G.fig = f;
    /* beside the objective, or at the head of the steps, where its smallest label still prints at about 6 point; or across the page */
    const need = f.min ? 8 / f.min * f.w : 190, most = Math.min(390, 340 / (f.h / f.w)), COL = 355, ways = [];
    if (st.steps || points.length) for (const w of [COL, COL * .85, need]) if (w >= need - 1 && w <= COL && w <= most) ways.push({ draw: w, where: 'col', tableSide: false });
    for (const w of [most, most * .85, most * .7, need]) if (w >= need - 1 && w <= most && w >= 170) ways.push({ draw: w, where: 'top', tableSide: true }, { draw: w, where: 'top', tableSide: false });
    let best = null;
    for (const way of ways) {
      const old = { ...st }; Object.assign(st, way, { draw: Math.round(way.draw) }); if (way.where === 'col' && !st.steps) st.points = Math.max(1, st.points);
      const ok = draw(LINES), cost = height - way.draw * .35; Object.assign(st, old);
      if (ok && (!best || cost < best.cost)) best = { ...way, draw: Math.round(way.draw), cost };
    }
    if (best) { delete best.cost; tryIt(best.where === 'col' && !st.steps ? { ...best, points: 1 } : best); }
    else if (need > most && need <= 732) for (const w of [732, need]) if (w * f.h / f.w < 420 && tryIt({ draw: Math.round(w), where: 'wide' })) break;
    if (st.draw) return true;
    G.fig = null;
  } return false; };
  /* a drawing with two errors, or with one; else two errors without it; else the drawing alone */
  let done = false;
  for (const n of [2, 1]) if (!done && errItems.length >= n && tryIt({ errs: n })) done = place1();
  if (!done && errItems.length > 1) tryIt({ errs: 2 });
  if (!done && !st.errs) place1();
  for (let n = st.points + 1; n <= points.length; n++) if (!tryIt({ points: n })) break;
  for (let n = st.errs + 1; n <= errItems.length; n++) if (!tryIt({ errs: n })) break;
  for (let n = 1; n <= riskItems.length; n++) if (!tryIt({ risks: n })) break;
  tryIt({ all: true });
  let lines = LINES; while (lines < 14 && draw(lines + 1)) lines++;
  const fits = draw(lines);
  return { fits, steps: `${st.steps}/${steps.length}`, points: `${st.points}/${points.length}`, nums: `${st.nums}/${nums.length}`, errs: `${st.errs}/${errItems.length}`, risks: `${st.risks}/${riskItems.length}`, draw: st.draw, all: st.all, lines };
}

/* ---------- the preview ---------- */
function build() {
  const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = CSS; document.head.append(link);
  host = document.createElement('div'); host.id = 'ho'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', 'One-page handout');
  root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<link rel="stylesheet" href="${esc(CSS)}"><div class="ho-bar"><b>One-page handout</b><span role="status"></span><button type="button" class="ho-go" disabled>Print or save as PDF</button><button type="button" class="ho-x">Close</button></div><div class="ho-view"><div class="ho-paper"><article class="ho-page" lang="en"></article></div></div>`;
  page = root.querySelector('.ho-page');
  root.querySelector('.ho-go').onclick = () => print();
  root.querySelector('.ho-x').onclick = close;
  // nothing done here may reach the slide engine behind it
  ['keydown', 'click', 'touchstart', 'touchend', 'pointerdown', 'wheel'].forEach(t => host.addEventListener(t, e => { if (t === 'keydown' && e.key === 'Escape') close(); e.stopPropagation(); }, { passive: true }));
  body.append(host);
  addEventListener('resize', scale);
  document.addEventListener('close', () => { if (host.isConnected) body.classList.add('lt-open'); }, true); // the help card closed on top of this one
  return new Promise(r => { const l = root.querySelector('link'); l.onload = l.onerror = r; });
}
function scale() { if (host && host.isConnected) { const w = root.querySelector('.ho-view').clientWidth - 24, k = Math.min(1.25, w / 816); host.style.setProperty('--k', k); } }
const others = on => [...body.children].forEach(n => { if (n !== host && !/^(SCRIPT|STYLE|LINK|DIALOG)$/.test(n.nodeName)) { if (on) { if (!n.inert) { n.inert = true; n.dataset.ho = ''; } } else if (n.dataset.ho !== undefined) { n.inert = false; delete n.dataset.ho; } } });
let paperStyle;
async function open() {
  if (busy || !L) return; busy = true; back = document.activeElement;
  body.classList.add('lt-open', 'ho-on'); // first, so that the Teach view steps aside
  reader = !!(window.__read && window.__read.on); const settled = reader && window.__read.close(); // the slides are read as slides; the reading view comes back on Close
  const made = host ? (body.append(host), null) : build();
  body.classList.add('lt-open', 'ho-on'); others(true); scale();
  const say = root.querySelector('[role=status]'), go = root.querySelector('.ho-go'); say.textContent = 'Making the page from the slides…'; go.disabled = true; page.textContent = '';
  root.querySelector('.ho-x').focus();
  // the slide engines print sideways, one slide per sheet: this rule turns the paper upright only while the handout is open
  paperStyle = paperStyle || Object.assign(document.createElement('style'), { textContent: '@page{size:8.5in 11in;margin:0}' }); document.head.append(paperStyle);
  let info = null;
  try {
    await made; scale(); await settled;
    for (let t = 0; t < 60 && getComputedStyle(page).width !== '816px'; t++) await wait(50); // opened again: the browser reads the style sheet again, and nothing can be measured before that await Promise.race([document.fonts.ready, wait(2500)]);
    const G = await gather();
    for (const f of G.figs.filter(f => f.img)) await Promise.race([f.node.decode().then(() => { f.w = f.node.naturalWidth; f.h = f.node.naturalHeight; }).catch(() => { G.figs = G.figs.filter(x => x !== f); }), wait(4000)]);
    page.innerHTML = '<b>Barlow</b> <em>x</em>'; await Promise.race([Promise.all(['400 13px Barlow', '600 13px Barlow', '700 13px Barlow', '500 14px "Barlow Condensed"', '700 20px "Barlow Condensed"', '500 13px Barlow'].map(f => document.fonts.load(f))), wait(2500)]);
    info = compose(G); say.textContent = ''; go.disabled = false; if (host.isConnected) go.focus();
  } catch (e) { say.textContent = 'The handout could not be made. The lesson itself still prints from the browser menu.'; console.error(e); }
  body.classList.add('lt-open'); busy = false;
  return info;
}
function close() {
  if (!host || !host.isConnected || busy) return;
  others(false); host.remove(); paperStyle.remove(); body.classList.remove('ho-on');
  if (!document.querySelector('dialog.lt-dialog[open]')) body.classList.remove('lt-open');
  if (reader) window.__read.open();
  else if (back && back.isConnected) back.focus({ preventScroll: true });
}

function start() {
  if (L || !window.__lesson || !window.__lessonTools || !PICK[ID]) return;
  L = window.__lesson;
  window.__lessonTools.addHandout(open);
}
window.__handout = { open, close, look: async i => { L = L || window.__lesson; const e = await slide(i); return e && blocks(e); }, codes: () => (L = L || window.__lesson, codes()), set: s => { PICK[ID] = s; L = window.__lesson; } };
document.addEventListener('lesson:ready', start);
start();
})();
