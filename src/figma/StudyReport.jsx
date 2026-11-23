import { useEffect, useRef } from 'react'
import './report.css'
const imgBrandPlanetariumMark = "/figma/report/9aed6.svg";
const imgPerson2 = "/figma/report/89342.svg";
const imgGroup = "/figma/report/99474.svg";
const imgGroup1 = "/figma/report/fe42c.svg";
const imgGroup2 = "/figma/report/25c73.svg";
const imgGroup3 = "/figma/report/764cd.svg";
const imgPerson4 = "/figma/report/6e420.svg";
const imgGroup4 = "/figma/report/765c3.svg";
const imgGroup5 = "/figma/report/f7d72.svg";
const imgPerson5 = "/figma/report/9bb58.svg";
const imgGroup6 = "/figma/report/47f48.svg";
const imgGroup7 = "/figma/report/3e8c2.svg";
const imgGroup8 = "/figma/report/dd521.svg";
const imgPerson6 = "/figma/report/513e8.svg";
const imgGroup9 = "/figma/report/e2eaa.svg";
const imgGroup10 = "/figma/report/c92df.svg";
const imgPerson7 = "/figma/report/451c0.svg";
const imgGroup11 = "/figma/report/e8014.svg";
const imgGroup12 = "/figma/report/f36be.svg";
const imgGroup13 = "/figma/report/487cd.svg";
const imgGroup14 = "/figma/report/c719a.svg";
const imgPerson9 = "/figma/report/c9ca8.svg";
const imgGroup15 = "/figma/report/5ee53.svg";
const imgGroup16 = "/figma/report/122a1.svg";
const imgGroup17 = "/figma/report/307fa.svg";
const imgPerson11 = "/figma/report/c73b0.svg";
const imgGroup18 = "/figma/report/61fa7.svg";
const imgGroup19 = "/figma/report/5a7e1.svg";
const imgGroup20 = "/figma/report/2895a.svg";
const imgGroup21 = "/figma/report/ae609.svg";
const imgGroup22 = "/figma/report/47fb5.svg";
const imgGroup23 = "/figma/report/5da3e.svg";
const imgGroup24 = "/figma/report/ba638.svg";
const imgGroup25 = "/figma/report/d7ee2.svg";
const imgGroup26 = "/figma/report/bf127.svg";
const imgGroup27 = "/figma/report/39fb8.svg";
const imgGroup28 = "/figma/report/d2f41.svg";
const imgGroup29 = "/figma/report/9f628.svg";
const imgGroup30 = "/figma/report/43959.svg";
const imgGroup31 = "/figma/report/97493.svg";
const imgGroup32 = "/figma/report/af6a4.svg";
const imgGroup33 = "/figma/report/90ba2.svg";
const imgLinearArrowsRestart = "/figma/report/6a32d.svg";
const imgTrailing = "/figma/report/f7c15.svg";
const imgIcon = "/figma/report/ba196.svg";
const imgLinearEssentionalUiMenuDots = "/figma/report/13c5e.svg";
const imgLinearDesignToolsLayers = "/figma/report/d0711.svg";
const imgLinearUsersUsersGroupRounded = "/figma/report/05130.svg";
const imgLinearNotesDocumentText = "/figma/report/ff168.svg";
const imgLinearTimeCalendar = "/figma/report/e9dc0.svg";
const imgRing = "/figma/report/06178.svg";
const imgSegment = "/figma/report/b3804.webp";
const imgLinearMapLocationGlobal = "/figma/report/755b1.svg";
const imgLinearUsersUsersGroupRounded1 = "/figma/report/61b7c.svg";
const imgLinearDesignToolsLayers1 = "/figma/report/77cdd.svg";
const imgLinearNotesDocumentText1 = "/figma/report/b8289.svg";
const imgChart = "/figma/report/94319.svg";
const imgDepth = "/figma/report/bfb34.svg";
const imgDepth1 = "/figma/report/202aa.svg";
const imgDepth2 = "/figma/report/407a2.svg";
const imgSegment1 = "/figma/report/cd456.svg";
const imgSegment2 = "/figma/report/18cea.svg";
const imgLinearElectronicDevicesLightbulbMinimalistic = "/figma/report/71566.svg";
const imgLinearElectronicDevicesLightbulbMinimalistic1 = "/figma/report/22144.svg";
const imgLinearMessagesConversationChatRoundLine = "/figma/report/89b86.svg";
const imgPersonFace = "/figma/report/051d4.svg";
const imgGroup34 = "/figma/report/55dcc.svg";
const imgGroup35 = "/figma/report/493e8.svg";
const imgGroup36 = "/figma/report/50c5e.svg";
const imgGroup37 = "/figma/report/87644.svg";
const imgGroup38 = "/figma/report/63a96.svg";
const imgGroup39 = "/figma/report/6a161.svg";
const imgPersonFace1 = "/figma/report/fb527.svg";
const imgGroup40 = "/figma/report/35747.svg";
const imgGroup41 = "/figma/report/6ae05.svg";
const imgGroup42 = "/figma/report/6956f.svg";
const imgPersonFace2 = "/figma/report/aa021.svg";
const imgGroup43 = "/figma/report/23ec1.svg";
const imgGroup44 = "/figma/report/4cf60.svg";
const imgGroup45 = "/figma/report/ef964.svg";
const imgTrack = "/figma/report/dbba7.svg";
const imgShare = "/figma/report/6d65f.svg";
const imgShare1 = "/figma/report/61518.svg";
const imgShare2 = "/figma/report/0931f.svg";
const imgVector = "/figma/report/fb277.svg";
const imgFrame554 = "/figma/report/6fe3f.svg";
const imgFrame260 = "/figma/report/34b9e.svg";
const imgFrame736 = "/figma/report/fdab7.svg";
const imgFrame2147263918 = "/figma/report/40d61.svg";
const imgFrame2147229883 = "/figma/report/d6138.svg";
const imgFrame2147263916 = "/figma/report/576d9.svg";
const imgLinearUsersUsersGroupRounded2 = "/figma/report/a0a2a.svg";
const imgPersonFace3 = "/figma/report/6222f.svg";
const imgGroup46 = "/figma/report/3efdf.svg";
const imgGroup47 = "/figma/report/29162.svg";
const imgGroup48 = "/figma/report/a419b.svg";
const imgGroup49 = "/figma/report/8bd4b.svg";
const imgGroup50 = "/figma/report/d80b0.svg";
const imgGroup51 = "/figma/report/96930.svg";
const imgPersonFace4 = "/figma/report/82521.svg";
const imgGroup52 = "/figma/report/ecdf3.svg";
const imgGroup53 = "/figma/report/23278.svg";
const imgGroup54 = "/figma/report/8fa57.svg";
const imgFace = "/figma/report/6a261.svg";
const imgGroup55 = "/figma/report/e14b1.svg";
const imgGroup56 = "/figma/report/e7c8c.svg";
const imgGroup57 = "/figma/report/72e5f.svg";
const imgGroup58 = "/figma/report/1cb72.svg";
const imgFace1 = "/figma/report/6541a.svg";
const imgGroup59 = "/figma/report/6be31.svg";
const imgGroup60 = "/figma/report/4d95f.svg";
const imgFace2 = "/figma/report/a85ef.svg";
const imgGroup61 = "/figma/report/3744f.svg";
const imgGroup62 = "/figma/report/0c018.svg";
const imgGroup63 = "/figma/report/b27fd.svg";
const imgGroup64 = "/figma/report/25d1c.svg";
const imgFace3 = "/figma/report/245e2.svg";
const imgGroup65 = "/figma/report/fd070.svg";
const imgGroup66 = "/figma/report/e1465.svg";
const imgGroup67 = "/figma/report/bb432.svg";
const imgFace4 = "/figma/report/f4f11.svg";
const imgGroup68 = "/figma/report/0a9d5.svg";
const imgGroup69 = "/figma/report/b8a6c.svg";
const imgGroup70 = "/figma/report/f7804.svg";
const imgGroup71 = "/figma/report/d33ce.svg";
const imgGroup72 = "/figma/report/ce5a8.svg";
const imgGroup73 = "/figma/report/89c78.svg";
const imgFace5 = "/figma/report/5e103.svg";
const imgGroup74 = "/figma/report/198d3.svg";
const imgGroup75 = "/figma/report/dd847.svg";
const imgGroup76 = "/figma/report/5f7f3.svg";
const imgGroup77 = "/figma/report/6955d.svg";
const imgGroup78 = "/figma/report/e81ec.svg";
const imgGroup79 = "/figma/report/b1dcb.svg";
const imgGroup80 = "/figma/report/a5fdc.svg";
const imgGroup81 = "/figma/report/59d05.svg";
const imgGroup82 = "/figma/report/2a822.svg";
const imgLinearMessagesConversationUnread = "/figma/report/eb5fd.svg";
const imgLinearEssentionalUiCursor = "/figma/report/bf101.svg";
const imgLinearBusinessStatisticChartSquare = "/figma/report/097d2.svg";
const imgLinearEssentionalUiInfoCircle = "/figma/report/c87ea.svg";

function BrandPlanetariumMark({ className }) {
  return (
    <div className={className || "relative size-[20px]"} data-node-id="1429:17706" data-name="Brand/Planetarium mark">
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgBrandPlanetariumMark} />
    </div>
  );
}

function PersonFace({ className, person = "2" }) {
  const is10 = person === "10";
  const is11 = person === "11";
  const is11Or14 = ["11", "14"].includes(person);
  const is12 = person === "12";
  const is13 = person === "13";
  const is14 = person === "14";
  const is14Or17 = ["14", "17"].includes(person);
  const is17 = person === "17";
  const is4 = person === "4";
  const is5 = person === "5";
  const is6 = person === "6";
  const is7 = person === "7";
  const is7Or10 = ["7", "10"].includes(person);
  const is7Or9Or14 = ["7", "9", "14"].includes(person);
  const is9 = person === "9";
  return (
    <div className={className || "overflow-clip relative rounded-[32px] size-[64px]"} id={is17 ? "node-1019_6895" : is14 ? "node-1019_6889" : is13 ? "node-1019_6887" : is12 ? "node-1019_6885" : is11 ? "node-1019_6883" : is10 ? "node-1019_6881" : is9 ? "node-1019_6879" : is7 ? "node-1019_6875" : is6 ? "node-1019_6873" : is5 ? "node-1019_6871" : is4 ? "node-1019_6869" : "node-1019_6865"}>
      <img alt="" className="absolute block inset-0 max-w-none size-full" src={is11 ? imgPerson11 : ["9", "17"].includes(person) ? imgPerson9 : is7 ? imgPerson7 : ["6", "14"].includes(person) ? imgPerson6 : ["5", "13"].includes(person) ? imgPerson5 : ["4", "12"].includes(person) ? imgPerson4 : imgPerson2} />
      <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" id={is17 ? "node-1019_6734" : is14 ? "node-1019_6687" : is13 ? "node-1019_6672" : is12 ? "node-1019_6657" : is11 ? "node-1019_6639" : is10 ? "node-1019_6624" : is9 ? "node-1019_6608" : is7 ? "node-1019_6577" : is6 ? "node-1019_6563" : is5 ? "node-1019_6547" : is4 ? "node-1019_6533" : "node-1019_6502"} data-name="Vector">
        <div className={`absolute contents ${is17 ? "inset-[11.8%_15.72%_10.52%_13.58%]" : is14 ? "inset-[15.05%_15.28%_10.58%_15%]" : is13 ? "inset-[5.42%_7.59%_12.84%_15.63%]" : is12 ? "inset-[10.9%_15.25%_11.43%_15.27%]" : is11 ? "inset-[15.36%_15.28%_10.58%_15%]" : is10 ? "inset-[15.49%_16.03%_12%_15.99%]" : is9 ? "inset-[5.42%_15.37%_10.36%_13.07%]" : is7 ? "inset-[15.96%_16.03%_12%_15.99%]" : is6 ? "inset-[9%_16.1%_10.59%_16.15%]" : is5 ? "inset-[12.5%_16.48%_12.27%_14.58%]" : is4 ? "inset-[9%_15.69%_11.07%_11.98%]" : "inset-[12.88%_15.98%_12.62%_14.99%]"}`} id={is17 ? "node-1019_6735" : is14 ? "node-1019_6688" : is13 ? "node-1019_6673" : is12 ? "node-1019_6658" : is11 ? "node-1019_6640" : is10 ? "node-1019_6625" : is9 ? "node-1019_6609" : is7 ? "node-1019_6578" : is6 ? "node-1019_6564" : is5 ? "node-1019_6548" : is4 ? "node-1019_6534" : "node-1019_6503"} data-name="Group">
          <div className={`absolute contents ${is17 ? "inset-[11.8%_15.72%_10.52%_13.58%]" : is14 ? "inset-[15.05%_15.28%_10.58%_15%]" : is13 ? "inset-[5.42%_7.59%_12.84%_15.63%]" : is12 ? "inset-[10.9%_15.25%_11.43%_15.27%]" : is11 ? "inset-[15.36%_15.28%_10.58%_15%]" : is10 ? "inset-[15.49%_16.03%_12%_15.99%]" : is9 ? "inset-[5.42%_15.37%_10.36%_13.07%]" : is7 ? "inset-[15.96%_16.03%_12%_15.99%]" : is6 ? "inset-[9%_16.1%_10.59%_16.15%]" : is5 ? "inset-[12.5%_16.48%_12.27%_14.58%]" : is4 ? "inset-[9%_15.69%_11.07%_11.98%]" : "inset-[12.88%_15.98%_12.62%_14.99%]"}`} id={is17 ? "node-1019_6736" : is14 ? "node-1019_6689" : is13 ? "node-1019_6674" : is12 ? "node-1019_6659" : is11 ? "node-1019_6641" : is10 ? "node-1019_6626" : is9 ? "node-1019_6610" : is7 ? "node-1019_6579" : is6 ? "node-1019_6565" : is5 ? "node-1019_6549" : is4 ? "node-1019_6535" : "node-1019_6504"} data-name="Group">
            <div className={`absolute contents ${is17 ? "inset-[11.8%_15.72%_10.52%_13.58%]" : is14 ? "inset-[15.05%_15.28%_10.58%_15%]" : is13 ? "inset-[5.42%_7.59%_12.84%_15.63%]" : is12 ? "inset-[10.9%_15.25%_11.43%_15.27%]" : is11 ? "inset-[15.36%_15.28%_10.58%_15%]" : is10 ? "inset-[15.49%_16.03%_12%_15.99%]" : is9 ? "inset-[5.42%_15.37%_10.36%_13.07%]" : is7 ? "inset-[15.96%_16.03%_12%_15.99%]" : is6 ? "inset-[9%_16.1%_10.59%_16.15%]" : is5 ? "inset-[12.5%_16.48%_12.27%_14.58%]" : is4 ? "inset-[9%_15.69%_11.07%_11.98%]" : "inset-[12.88%_15.98%_12.62%_14.99%]"}`} id={is17 ? "node-1019_6737" : is14 ? "node-1019_6690" : is13 ? "node-1019_6675" : is12 ? "node-1019_6660" : is11 ? "node-1019_6642" : is10 ? "node-1019_6627" : is9 ? "node-1019_6611" : is7 ? "node-1019_6580" : is6 ? "node-1019_6566" : is5 ? "node-1019_6550" : is4 ? "node-1019_6536" : "node-1019_6505"} data-name="Group">
              <div className={`absolute contents ${is17 ? "inset-[11.8%_15.72%_10.52%_13.58%]" : is14 ? "inset-[15.05%_15.28%_10.58%_15%]" : is13 ? "inset-[5.42%_7.59%_12.84%_15.63%]" : is12 ? "inset-[10.9%_15.25%_11.43%_15.27%]" : is11 ? "inset-[15.36%_15.28%_10.58%_15%]" : is10 ? "inset-[15.49%_16.03%_12%_15.99%]" : is9 ? "inset-[5.42%_15.37%_10.36%_13.07%]" : is7 ? "inset-[15.96%_16.03%_12%_15.99%]" : is6 ? "inset-[9%_16.1%_10.59%_16.15%]" : is5 ? "inset-[12.5%_16.48%_12.27%_14.58%]" : is4 ? "inset-[9%_15.69%_11.07%_11.98%]" : "inset-[12.88%_15.98%_12.62%_14.99%]"}`} id={is17 ? "node-1019_6738" : is14 ? "node-1019_6691" : is13 ? "node-1019_6676" : is12 ? "node-1019_6661" : is11 ? "node-1019_6643" : is10 ? "node-1019_6628" : is9 ? "node-1019_6612" : is7 ? "node-1019_6581" : is6 ? "node-1019_6567" : is5 ? "node-1019_6551" : is4 ? "node-1019_6537" : "node-1019_6506"} data-name="Group">
                <div className={`absolute ${is17 ? "inset-[40.78%_15.72%_10.52%_13.58%]" : is13 ? "inset-[37.31%_7.59%_12.84%_15.63%]" : is12 ? "inset-[39.13%_15.25%_11.43%_15.27%]" : is11Or14 ? "inset-[39.63%_15.28%_10.58%_15%]" : is9 ? "inset-[39.47%_15.37%_10.36%_13.07%]" : is7Or10 ? "inset-[39.65%_16.03%_12%_15.99%]" : is6 ? "inset-[38.94%_16.1%_10.59%_16.15%]" : is5 ? "inset-[39.59%_16.48%_12.27%_14.58%]" : is4 ? "inset-[39.6%_15.69%_11.07%_11.98%]" : "inset-[40.64%_15.98%_12.62%_14.99%]"}`} id={is17 ? "node-1019_6739" : is14 ? "node-1019_6692" : is13 ? "node-1019_6677" : is12 ? "node-1019_6662" : is11 ? "node-1019_6644" : is10 ? "node-1019_6629" : is9 ? "node-1019_6613" : is7 ? "node-1019_6582" : is6 ? "node-1019_6568" : is5 ? "node-1019_6552" : is4 ? "node-1019_6538" : "node-1019_6507"} data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={is17 ? imgGroup32 : is14 ? imgGroup28 : is13 ? imgGroup25 : is12 ? imgGroup22 : is11 ? imgGroup18 : is9 ? imgGroup15 : is7Or10 ? imgGroup11 : is6 ? imgGroup9 : is5 ? imgGroup6 : is4 ? imgGroup4 : imgGroup} />
                </div>
                <div className={`absolute ${is17 ? "inset-[11.8%_25.96%_55.42%_33.84%]" : is14 ? "inset-[15.05%_29.79%_54.55%_31.41%]" : is13 ? "inset-[5.42%_28.12%_55.17%_23.94%]" : is12 ? "inset-[10.9%_30.09%_55.43%_36.31%]" : is11 ? "inset-[15.36%_29.56%_55.34%_30.97%]" : is10 ? "inset-[15.49%_29.04%_54.89%_32.97%]" : is9 ? "inset-[5.42%_28.12%_55.17%_23.93%]" : is7 ? "inset-[15.96%_29.64%_55.46%_36.66%]" : is5 ? "inset-[12.5%_29.46%_55.35%_32.2%]" : ["4", "6"].includes(person) ? "inset-[9%_18.78%_52.7%_23.04%]" : "inset-[12.88%_21.51%_54.7%_27.27%]"}`} id={is17 ? "node-1019_6742" : is14 ? "node-1019_6695" : is13 ? "node-1019_6680" : is12 ? "node-1019_6665" : is11 ? "node-1019_6647" : is10 ? "node-1019_6632" : is9 ? "node-1019_6616" : is7 ? "node-1019_6585" : is6 ? "node-1019_6571" : is5 ? "node-1019_6555" : is4 ? "node-1019_6541" : "node-1019_6510"} data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={is17 ? imgGroup33 : is14 ? imgGroup29 : is13 ? imgGroup26 : is12 ? imgGroup23 : is11 ? imgGroup19 : is10 ? imgGroup17 : is9 ? imgGroup16 : is7 ? imgGroup12 : is6 ? imgGroup10 : is5 ? imgGroup7 : is4 ? imgGroup5 : imgGroup1} />
                </div>
                <div className={`absolute ${is14Or17 ? "inset-[28.08%_31.71%_58.48%_51.1%]" : is13 ? "inset-[27.83%_33.46%_60.23%_56.56%]" : is12 ? "inset-[25.61%_33.75%_58.83%_51.08%]" : is7 ? "inset-[26.19%_31.28%_60.64%_49.86%]" : "inset-[27.23%_32.44%_60.25%_51.36%]"}`} id={is17 ? "node-1019_6745" : is14 ? "node-1019_6698" : is13 ? "node-1019_6683" : is12 ? "node-1019_6668" : is11 ? "node-1019_6650" : is10 ? "node-1019_6635" : is9 ? "node-1019_6619" : is7 ? "node-1019_6588" : is6 ? "node-1019_6574" : is5 ? "node-1019_6558" : is4 ? "node-1019_6544" : "node-1019_6513"} data-name="Group">
                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={is14Or17 ? imgGroup30 : is13 ? imgGroup27 : is12 ? imgGroup24 : is7 ? imgGroup13 : imgGroup2} />
                </div>
                {["2", "5", "7", "9", "11", "14"].includes(person) && (
                  <div className={`absolute ${is11 ? "inset-[35.51%_30.71%_60.6%_53.74%]" : is7Or9Or14 ? "inset-[33.78%_31.93%_54.12%_43.53%]" : is5 ? "inset-[35.11%_30.4%_60.37%_52.67%]" : "inset-[33.95%_29.08%_61.75%_51.97%]"}`} id={is14 ? "node-1019_6700" : is11 ? "node-1019_6652" : is9 ? "node-1019_6621" : is7 ? "node-1019_6590" : is5 ? "node-1019_6560" : "node-1019_6515"} data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={is11 ? imgGroup20 : is7Or9Or14 ? imgGroup14 : is5 ? imgGroup8 : imgGroup3} />
                  </div>
                )}
                {is11Or14 && (
                  <div className={`absolute ${is14 ? "inset-[28.07%_25.97%_63.85%_36.72%]" : "inset-[28.01%_27.55%_64.15%_35.75%]"}`} id={is14 ? "node-1019_6702" : "node-1019_6655"} data-name="Group">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={is14 ? imgGroup31 : imgGroup21} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MarkerNumber({ className, number = "1", size = "20", tone = "Neutral" }) {
  return (
    <div className={className || "bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] size-[20px] to-[rgba(255,255,255,0.04)]"} data-node-id="818:4973">
      <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] text-center whitespace-nowrap" data-node-id="818:4974">
        {number}
      </p>
    </div>
  );
}

// Contents rail: chapter rows (and their sub rows) map to article sections by Figma node id.
const RAIL = [
  ['3087:36429', '3087:36551'], ['3087:36432', '3087:36640'], ['3087:36435', '3087:36691'],
  ['3087:36439', '3087:36696', 1], ['3087:36441', '3087:37008', 1], ['3087:36443', '3087:37071', 1], ['3087:36445', '3087:37159', 1], ['3087:36447', '3087:37237', 1],
  ['3087:36449', '3087:37675'], ['3087:36453', '3087:37680', 1],
  ['3087:36455', '3087:38101'], ['3087:36459', '3087:38107', 1], ['3087:36461', '3087:38136', 1],
  ['3087:36463', '3087:38165'], ['3087:36467', '3087:38171', 1], ['3087:36469', '3087:38208', 1], ['3087:36471', '3087:38503', 1],
  ['3087:36473', '3087:38552'], ['3087:36476', '3087:38608'],
]

function useRailSpy(ref) {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const q = (id) => root.querySelector(`[data-node-id="${id}"]`)
    const items = RAIL.map(([row, sec, sub]) => ({ row: q(row), sec: q(sec), sub: !!sub })).filter((x) => x.row && x.sec)
    let scroller = root.parentElement
    while (scroller && scroller !== document.body && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
    const target = scroller && scroller !== document.body ? scroller : window
    const offs = []
    items.forEach((it, i) => {
      it.row.classList.add(it.sub ? 'rp-sub' : 'rp-ch')
      const go = () => it.sec.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
      it.row.addEventListener('click', go)
      offs.push(() => it.row.removeEventListener('click', go))
      it.i = i
    })
    let raf = 0, last = { ch: null, sub: null }
    const update = () => {
      raf = 0
      const top = (target === window ? 0 : target.getBoundingClientRect().top) + 140
      let ch = null, sub = null
      for (const it of items) {
        if (it.sec.getBoundingClientRect().top <= top) { if (it.sub) sub = it; else { ch = it; sub = null } }
      }
      if (!ch) ch = items.find((x) => !x.sub)
      if (sub && sub.sec.getBoundingClientRect().bottom < top) sub = null
      if (ch !== last.ch) { last.ch?.row.removeAttribute('data-active'); ch?.row.setAttribute('data-active', '') }
      if (sub !== last.sub) { last.sub?.row.removeAttribute('data-active'); sub?.row.setAttribute('data-active', '') }
      last = { ch, sub }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    target.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => { target.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); offs.forEach((f) => f()) }
  }, [ref])
}

export default function StudyReport() {
  const rootRef = useRef(null)
  useRailSpy(rootRef)
  return (
    <div ref={rootRef} className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:36423" data-name="Scroll">
              <div className="content-stretch flex gap-[40px] items-start overflow-clip pb-[96px] pl-[28px] pr-[20px] pt-[40px] relative shrink-0 w-full max-w-[1320px] mx-auto" data-node-id="3087:36424" data-name="Layout">
                <div className="content-stretch flex flex-col gap-[24px] items-start sticky top-[84px] shrink-0 w-[200px]" data-node-id="3087:36425" data-name="Rail">
                  <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:36426" data-name="Contents ctn">
                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36427">
                      Contents
                    </p>
                    <div className="content-stretch flex flex-col gap-[2px] items-start relative shrink-0 w-full" data-node-id="3087:36428" data-name="Table">
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[10px] shrink-0 text-[14px] w-full" data-node-id="3087:36429" data-name="Card">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36430">
                          01
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36431">
                          The short version
                        </p>
                      </div>
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[8px] shrink-0 text-[14px] w-full" data-node-id="3087:36432" data-name="Wrap">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36433">
                          02
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36434">
                          What we tested
                        </p>
                      </div>
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[8px] shrink-0 text-[14px] w-full" data-node-id="3087:36435" data-name="Wrap">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36436">
                          03
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36437">
                          How they answered
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start pb-[4px] pl-[40px] pr-[10px] relative shrink-0 w-full" data-node-id="3087:36438" data-name="Table wrap">
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36439" data-name="Trust ctn">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36440">
                            Trust
                          </p>
                        </div>
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36441" data-name="Question">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36442">
                            Would they click
                          </p>
                        </div>
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36443" data-name="Crypto fit ctn">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36444">
                            Crypto fit
                          </p>
                        </div>
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36445" data-name="Question">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36446">
                            Would they sign up
                          </p>
                        </div>
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36447" data-name="Meaning">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36448">
                            What it suggests
                          </p>
                        </div>
                      </div>
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[8px] shrink-0 text-[14px] w-full" data-node-id="3087:36449" data-name="Wrap">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36450">
                          04
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36451">
                          How each group did
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start pb-[4px] pl-[40px] pr-[10px] relative shrink-0 w-full" data-node-id="3087:36452" data-name="Groups ctn">
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36453" data-name="Groups wrap">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36454">
                            Groups
                          </p>
                        </div>
                      </div>
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[8px] shrink-0 text-[14px] w-full" data-node-id="3087:36455" data-name="Wrap">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36456">
                          05
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36457">
                          What people said
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start pb-[4px] pl-[40px] pr-[10px] relative shrink-0 w-full" data-node-id="3087:36458" data-name="In their ctn">
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36459" data-name="In their wrap">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36460">
                            In their words
                          </p>
                        </div>
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36461" data-name="Words they ctn">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36462">
                            Words they kept using
                          </p>
                        </div>
                      </div>
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[8px] shrink-0 text-[14px] w-full" data-node-id="3087:36463" data-name="Wrap">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36464">
                          06
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36465">
                          What to do next
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start pb-[4px] pl-[40px] pr-[10px] relative shrink-0 w-full" data-node-id="3087:36466" data-name="List">
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36467" data-name="Actions ctn">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36468">
                            Actions
                          </p>
                        </div>
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36469" data-name="The plan ctn">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36470">
                            The plan in detail
                          </p>
                        </div>
                        <div className="content-stretch flex items-start py-[4px] relative shrink-0 w-full" data-node-id="3087:36471" data-name="Action">
                          <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36472">
                            What to test next
                          </p>
                        </div>
                      </div>
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[8px] shrink-0 text-[14px] w-full" data-node-id="3087:36473" data-name="Wrap">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36474">
                          07
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36475">
                          How sure we are
                        </p>
                      </div>
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-start leading-[18px] px-[10px] py-[6px] relative rounded-[8px] shrink-0 text-[14px] w-full" data-node-id="3087:36476" data-name="Wrap">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)] w-[20px]" data-node-id="3087:36477">
                          08
                        </p>
                        <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36478">
                          Every group
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-[var(--surface\/1,rgba(255,255,255,0.02))] content-stretch flex flex-col gap-[12px] items-center p-[16px] relative rounded-[12px] shrink-0 w-full" data-node-id="3087:36479" data-name="At wrap">
                    <div className="content-stretch flex items-start relative shrink-0 w-full" data-node-id="3087:36480" data-name="At ctn">
                      <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36481">
                        At a glance
                      </p>
                    </div>
                    <div className="content-stretch flex flex-col gap-[24px] items-center relative shrink-0 w-full" data-node-id="3087:36482" data-name="Body">
                      <div className="content-stretch flex flex-col gap-[16px] items-center overflow-clip relative shrink-0 w-full" data-node-id="3087:36483" data-name="Wrap">
                        <div className="relative shrink-0 size-[160px]" data-node-id="3087:36484" data-name="Inner">
                          <div className="absolute left-[8px] size-[144px] top-[8px]" data-node-id="3087:36485" data-name="Ring">
                            <div className="absolute inset-[-4.17%]">
                              <img alt="" className="block max-w-none size-full" src={imgRing} />
                            </div>
                          </div>
                          <div className="pl-rv-ring absolute left-[2px] size-[156px] top-[2px]" data-node-id="3087:36486" data-name="Segment">
                            <div className="absolute inset-[-12.82%_-11.93%_45.11%_37.18%]">
                              <img alt="" className="block max-w-none size-full" src={imgSegment} />
                            </div>
                          </div>
                          <div className="[word-break:break-word] absolute content-stretch flex flex-col items-center left-[58px] overflow-clip top-[52px] whitespace-nowrap" data-node-id="3087:36487" data-name="Heading">
                            <p className="font-['Geist'] font-medium leading-[40px] relative shrink-0 text-[36px] text-[color:var(--text\/primary,white)] tracking-[-0.72px]" data-count="22" data-node-id="3087:36488">
                              22
                            </p>
                            <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[10px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36489">
                              Grade F
                            </p>
                          </div>
                        </div>
                        <div className="content-stretch flex flex-col items-center overflow-clip relative shrink-0" data-node-id="3087:36490" data-name="Study score ctn">
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] text-center w-full" data-node-id="3087:36491">
                            Study score out of 100
                          </p>
                        </div>
                      </div>
                      <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col gap-[16px] items-start pt-[16px] relative shrink-0 w-full" data-node-id="3087:36492" data-name="Wrap">
                        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36493" data-name="Inner">
                          <div className="h-[17px] overflow-clip relative shrink-0 w-full" data-node-id="3087:36494" data-name="Chart">
                            <div className="pl-rv-bar absolute bg-[var(--accent\/green,#00d492)] h-[17px] left-0 right-[65.48%] rounded-[4px] top-0" style={{ "--i": 0 }} data-node-id="3087:36495" data-name="Bar" />
                            <div className="pl-rv-bar absolute bg-[var(--accent\/purple,#9e71ff)] h-[17px] left-[35.71%] right-[22.62%] rounded-[4px] top-0" style={{ "--i": 3 }} data-node-id="3087:36496" data-name="Bar" />
                            <div className="pl-rv-bar absolute bg-[var(--accent\/orange,#ff9954)] h-[17px] left-[78.57%] right-0 rounded-[4px] top-0" style={{ "--i": 6 }} data-node-id="3087:36497" data-name="Bar" />
                          </div>
                          <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:36498" data-name="Wrap">
                            <div className="content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:36499" data-name="Inner">
                              <div className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" data-node-id="3087:36500" data-name="Row">
                                <p className="[word-break:break-word] font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36501">
                                  36%
                                </p>
                                <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 4 }} data-node-id="3087:36502" data-name="Settings/Pill">
                                  <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:36502;2913:59187" data-name="Label wrap">
                                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:36502;776:5801">
                                      Trust it
                                    </p>
                                  </div>
                                </div>
                              </div>
                              <div className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" data-node-id="3087:36503" data-name="Row">
                                <p className="[word-break:break-word] font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36504">
                                  42%
                                </p>
                                <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(158,113,255,0.18)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(158,113,255,0.08)]" style={{ "--i": 6 }} data-node-id="3087:36505" data-name="Settings/Pill">
                                  <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:36505;2913:59195" data-name="Label wrap">
                                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/purple,#9e71ff)] whitespace-nowrap" data-node-id="I3087:36505;776:5805">
                                      Not sure
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:36506" data-name="Inner">
                              <div className="content-stretch flex gap-[6px] items-center relative shrink-0 w-full" data-node-id="3087:36507" data-name="Row">
                                <p className="[word-break:break-word] font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36508">
                                  22%
                                </p>
                                <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" style={{ "--i": 8 }} data-node-id="3087:36509" data-name="Settings/Pill">
                                  <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:36509;2913:59211" data-name="Label wrap">
                                    <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:36509;2575:16738">
                                      Don’t trust it
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36510">
                          Answers on trust
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="3087:36511" data-name="Article">
                  <div className="content-stretch flex flex-col gap-[24px] items-start pb-[48px] relative shrink-0 w-full" data-node-id="3087:36512" data-name="Report header">
                    <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:36513" data-name="Title">
                      <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:36514" data-name="Audience study wrap">
                        <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:36515" data-name="Heading">
                          <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36516">
                            Audience study report
                          </p>
                          <p className="font-['Roboto_Serif'] font-normal font-normal leading-[44px] min-w-full relative shrink-0 text-[36px] text-[color:var(--text\/primary,white)] tracking-[-0.54px] w-[min-content]" data-node-id="3087:36517" style={{ fontVariationSettings: '"GRAD" 0, "wdth" 100' }}>
                            Logo mark: brand perception and trust
                          </p>
                        </div>
                        <div className="content-stretch flex gap-[16px] items-start relative shrink-0" data-node-id="3087:36518" data-name="Logo mark ctn">
                          <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:36519" data-name="Logo mark wrap">
                            <div className="relative shrink-0 size-[14px]" data-node-id="3087:36520" data-name="Linear / Map & Location / Global">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearMapLocationGlobal} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:36521">
                              Logo mark on its own
                            </p>
                          </div>
                          <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:36522" data-name="Groups ctn">
                            <div className="relative shrink-0 size-[14px]" data-node-id="3087:36523" data-name="Linear / Users / Users Group Rounded">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearUsersUsersGroupRounded1} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:36524">
                              12 groups
                            </p>
                          </div>
                          <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:36525" data-name="Questions ctn">
                            <div className="relative shrink-0 size-[14px]" data-node-id="3087:36526" data-name="Linear / Design, Tools / Layers">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearDesignToolsLayers1} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:36527">
                              6 questions
                            </p>
                          </div>
                          <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:36528" data-name="Answers each ctn">
                            <div className="relative shrink-0 size-[14px]" data-node-id="3087:36529" data-name="Linear / Notes / Document Text">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearNotesDocumentText1} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:36530">
                              72 answers each
                            </p>
                          </div>
                          <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:36531" data-name="Oct ctn">
                            <div className="relative shrink-0 size-[14px]" data-node-id="3087:36532" data-name="Linear / Time / Calendar">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearTimeCalendar} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:36533">
                              Oct 22 2026
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="[word-break:break-word] font-['Geist'] font-normal leading-[22px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[640px]" data-node-id="3087:36534">
                        12 audience groups built from 7.8M public accounts saw a solo logo mark and answered 6 questions about trust and intent.
                      </p>
                    </div>
                    <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:36535" data-name="Heading">
                      <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36536">
                        The decision this informs
                      </p>
                      <p className="font-['Geist'] font-normal leading-[18px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:36537">
                        Should the logo launch on its own or with the brand name and a line about the product?
                      </p>
                    </div>
                    <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[24px] items-start leading-[16px] relative shrink-0 text-[12px] w-full whitespace-nowrap" data-node-id="3087:36538" data-name="Run details">
                      <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip relative shrink-0" data-node-id="3087:36539" data-name="Heading">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36540">
                          Run
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36541">
                          Oct 22 2026 at 1:11 PM
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip relative shrink-0" data-node-id="3087:36542" data-name="Heading">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36543">
                          Questions
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36544">
                          6 questions
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip relative shrink-0" data-node-id="3087:36545" data-name="Heading">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36546">
                          Groups
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36547">
                          12 from 7.8M accounts
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip relative shrink-0" data-node-id="3087:36548" data-name="Heading">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36549">
                          Confidence
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:36550">
                          High
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col gap-[32px] items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:36551" data-name="Short version">
                    <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36552" data-name="Header">
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:36553" data-name="Section title">
                        <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:36554" data-name="Inner">
                          <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36555">
                            01
                          </p>
                          <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:36556">
                            The short version
                          </p>
                        </div>
                      </div>
                      <p className="[word-break:break-word] font-['Roboto_Serif'] font-normal font-normal leading-[44px] relative shrink-0 text-[36px] text-[color:var(--text\/primary,white)] tracking-[-0.54px] w-full" data-node-id="3087:36557" style={{ fontVariationSettings: '"GRAD" 0, "wdth" 100' }}>
                        The logo looks modern but on its own it doesn’t earn trust.
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[32px] items-start relative shrink-0 w-full" data-node-id="3087:36558" data-name="Chart and findings">
                      <div className="content-stretch flex gap-[20px] items-center pt-[24px] relative shrink-0" data-node-id="3087:36559" data-name="Trust wrap">
                        <div className="content-stretch flex flex-col gap-[16px] items-start overflow-clip relative shrink-0" data-node-id="3087:36560" data-name="List">
                          <div className="pl-rv-fade content-stretch flex gap-[10px] items-start overflow-clip relative shrink-0" style={{ "--i": 4 }} data-node-id="3087:36561" data-name="Trust ctn">
                            <div className="h-[17px] overflow-clip relative shrink-0 w-[10px]" data-node-id="3087:36562" data-name="Chart">
                              <div className="absolute bg-[#4fd1ff] left-0 rounded-[999px] size-[10px] top-[4px]" data-node-id="3087:36563" data-name="Dot" />
                            </div>
                            <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip relative shrink-0" data-node-id="3087:36564" data-name="Trust wrap">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36565">
                                Trust it
                              </p>
                              <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="3087:36566" data-name="Suggested">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[0] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="3087:36567">
                                  <span className="leading-[16px]">36%</span>
                                  <span className="leading-[16px] text-[color:var(--text\/muted,#9e9e9e)]">{` likely 31 to 43`}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="pl-rv-fade content-stretch flex gap-[10px] items-start overflow-clip relative shrink-0" style={{ "--i": 6 }} data-node-id="3087:36568" data-name="Answer">
                            <div className="h-[17px] overflow-clip relative shrink-0 w-[10px]" data-node-id="3087:36569" data-name="Chart">
                              <div className="absolute bg-[rgba(255,255,255,0.24)] left-0 rounded-[999px] size-[10px] top-[4px]" data-node-id="3087:36570" data-name="Dot" />
                            </div>
                            <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip relative shrink-0" data-node-id="3087:36571" data-name="Answer">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36572">
                                Not sure
                              </p>
                              <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="3087:36573" data-name="Suggested">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36574">
                                  42% likely 37 to 47
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="pl-rv-fade content-stretch flex gap-[10px] items-start overflow-clip relative shrink-0" style={{ "--i": 8 }} data-node-id="3087:36575" data-name="Don t ctn">
                            <div className="h-[17px] overflow-clip relative shrink-0 w-[10px]" data-node-id="3087:36576" data-name="Chart">
                              <div className="absolute bg-[var(--accent\/orange,#ff9954)] left-0 rounded-[999px] size-[10px] top-[4px]" data-node-id="3087:36577" data-name="Dot" />
                            </div>
                            <div className="content-stretch flex flex-col gap-[2px] items-start overflow-clip relative shrink-0" data-node-id="3087:36578" data-name="Don t wrap">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36579">
                                Don’t trust it
                              </p>
                              <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:36580" data-name="Suggested">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[0] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:36581">
                                  <span className="leading-[16px] text-[color:var(--accent\/orange,#ff9954)]">22%</span>
                                  <span className="leading-[16px] text-[color:var(--text\/muted,#9e9e9e)]">{` likely 19 to 24`}</span>
                                </p>
                                <div className="relative shrink-0 size-[12px]" data-node-id="3087:36582" data-name="Chart">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgChart} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="relative shrink-0 size-[176px]" data-node-id="3087:36586" data-name="Wrap">
                          <div className="pl-rv-ring absolute h-[172px] left-[11px] top-[2px] w-[162px]" data-node-id="3087:36587" data-name="Depth">
                            <div className="absolute bottom-1/2 left-[18.13%] right-0 top-0">
                              <img alt="" className="block max-w-none size-full" src={imgDepth} />
                            </div>
                          </div>
                          <div className="pl-rv-ring absolute h-[172px] left-[11px] top-[2px] w-[162px]" data-node-id="3087:36588" data-name="Depth">
                            <div className="absolute bottom-0 left-[6.18%] right-0 top-1/2">
                              <img alt="" className="block max-w-none size-full" src={imgDepth1} />
                            </div>
                          </div>
                          <div className="pl-rv-ring absolute h-[172px] left-[11px] top-[2px] w-[162px]" data-node-id="3087:36589" data-name="Depth">
                            <div className="absolute inset-[11.47%_69.12%_25.91%_0]">
                              <img alt="" className="block max-w-none size-full" src={imgDepth2} />
                            </div>
                          </div>
                          <div className="pl-rv-ring absolute h-[172px] left-[3px] top-[2px] w-[162px]" data-node-id="3087:36590" data-name="Segment">
                            <div className="absolute bottom-1/2 left-[18.13%] right-0 top-0">
                              <img alt="" className="block max-w-none size-full" src={imgSegment1} />
                            </div>
                          </div>
                          <div className="pl-rv-ring absolute h-[172px] left-[3px] top-[2px] w-[162px]" data-node-id="3087:36591" data-name="Segment">
                            <div className="absolute bottom-0 left-[6.18%] right-0 top-1/2">
                              <img alt="" className="block max-w-none size-full" src={imgSegment2} />
                            </div>
                          </div>
                          <div className="pl-rv-ring absolute h-[172px] left-[3px] top-[2px] w-[162px]" data-node-id="3087:36592" data-name="Segment">
                            <div className="absolute inset-[11.47%_69.12%_25.91%_0]">
                              <img alt="" className="block max-w-none size-full" src={imgDepth2} />
                            </div>
                          </div>
                          <div className="-translate-y-1/2 [word-break:break-word] absolute content-stretch flex flex-col items-center left-[48px] text-center top-1/2 w-[72px]" data-node-id="3087:36593" data-name="Heading">
                            <p className="font-['Geist'] font-medium leading-[20px] relative shrink-0 text-[22px] text-[color:var(--text\/primary,white)] w-[84px]" data-count="36" data-count-suffix="%" data-node-id="3087:36594">
                              36%
                            </p>
                            <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-[84px]" data-node-id="3087:36595">
                              trust it
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[8px] items-start min-w-px relative" data-node-id="3087:36596" data-name="Table">
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36597">
                          Key findings
                        </p>
                        <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:36598" data-name="List">
                          <div className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36599" data-name="Finding">
                            <MarkerNumber className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] shrink-0 size-[20px] to-[rgba(255,255,255,0.04)]" />
                            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative text-[14px]" data-node-id="3087:36601" data-name="Heading">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:36602">
                                Trust stays low.
                              </p>
                              <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:36603">
                                42% aren’t sure and only 36% trust it.
                              </p>
                            </div>
                          </div>
                          <div className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36604" data-name="Finding">
                            <MarkerNumber className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] shrink-0 size-[20px] to-[rgba(255,255,255,0.04)]" number="2" />
                            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative text-[14px]" data-node-id="3087:36606" data-name="Heading">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:36607">
                                Few would act on it.
                              </p>
                              <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:36608">
                                14% would click an ad and 9% would sign up.
                              </p>
                            </div>
                          </div>
                          <div className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36609" data-name="Finding">
                            <MarkerNumber className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] shrink-0 size-[20px] to-[rgba(255,255,255,0.04)]" number="3" />
                            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative text-[14px]" data-node-id="3087:36611" data-name="Heading">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:36612">
                                It reads as modern.
                              </p>
                              <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:36613">
                                48% called it modern and minimal.
                              </p>
                            </div>
                          </div>
                          <div className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36614" data-name="Finding">
                            <MarkerNumber className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] shrink-0 size-[20px] to-[rgba(255,255,255,0.04)]" number="4" />
                            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative text-[14px]" data-node-id="3087:36616" data-name="Heading">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:36617">
                                Men 25–34 lead.
                              </p>
                              <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-full" data-node-id="3087:36618">
                                They score 29 against 16 for Women 55+.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex gap-[24px] items-start relative shrink-0 w-full" data-node-id="3087:36619" data-name="Actions">
                      <div className="pl-hov-lift border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] items-center min-w-px overflow-clip p-[20px] relative rounded-[12px] self-stretch" data-node-id="3087:36620" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 365 138' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-9.3617 -41.868 47.455 -29.512 191.09 328.63)'><stop stop-color='rgba(212,242,92,0)' offset='0.56548'/><stop stop-color='rgba(212,242,92,0.12)' offset='1'/></radialGradient></defs></svg>\"), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.03) 100%)" }} data-name="Card">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px relative" data-node-id="3087:36621" data-name="Action">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(212,242,92,0.22)] gap-[6px] items-center px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(212,242,92,0.12)]" data-node-id="3087:36622" data-name="Card">
                            <div className="relative shrink-0 size-[12px]" data-node-id="3087:36623" data-name="Linear / Electronic, Devices / Lightbulb Minimalistic">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearElectronicDevicesLightbulbMinimalistic} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/lime,#d4f25c)] whitespace-nowrap" data-node-id="3087:36624">
                              Do this first
                            </p>
                          </div>
                          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36625" data-name="Action text">
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:36626">
                              Add a clear brand name below the mark.
                            </p>
                            <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="3087:36627" data-name="Action">
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] h-[26px] items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:36628" data-name="Card">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36629">
                                  Test this change
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="pl-hov-lift bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] items-center min-w-px overflow-clip p-[20px] relative rounded-[12px] self-stretch" data-node-id="3087:36630" data-name="Card">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] h-full items-start min-w-px relative" data-node-id="3087:36631" data-name="Action">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:36632" data-name="Card">
                            <div className="relative shrink-0 size-[12px]" data-node-id="3087:36633" data-name="Linear / Electronic, Devices / Lightbulb Minimalistic">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearElectronicDevicesLightbulbMinimalistic1} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:36634">
                              Next up
                            </p>
                          </div>
                          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36635" data-name="Action text">
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:36636">
                              Add a tagline that says what the product does.
                            </p>
                            <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="3087:36637" data-name="Ask ctn">
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] h-[26px] items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:36638" data-name="Card">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:36639">
                                  Ask the audience why
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:36640" data-name="What we tested">
                    <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start pb-[32px] relative shrink-0 w-full" data-node-id="3087:36641" data-name="Section title">
                      <div className="content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:36642" data-name="Inner">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36643">
                          02
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:36644">
                          What we tested
                        </p>
                      </div>
                      <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:36645">
                        One logo. Six questions. Twelve audience groups.
                      </p>
                    </div>
                    <div className="bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--surface\/4,rgba(255,255,255,0.08))] border-solid content-stretch flex gap-[8px] items-center overflow-clip px-[10px] py-[8px] relative rounded-[8px] shrink-0" data-node-id="3087:36646" data-name="Stimulus">
                      <div className="content-stretch flex gap-[4px] items-center relative shrink-0" data-node-id="3087:36647" data-name="What they ctn">
                        <div className="relative shrink-0 size-[14px]" data-node-id="3087:36648" data-name="Linear / Messages, Conversation / Chat Round Line">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearMessagesConversationChatRoundLine} />
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36649">
                          What they saw
                        </p>
                      </div>
                      <p className="[word-break:break-word] font-['Geist'] font-normal h-full leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] w-[438px]">A white rounded glyph on a deep burgundy gradient. No name and no other text.</p>
                    </div>
                    <div className="content-stretch flex flex-col gap-[8px] items-start pt-[48px] relative shrink-0 w-full" data-node-id="3087:36651" data-name="Who answered">
                      <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36652">
                        Who answered
                      </p>
                      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] grid-rows-[repeat(2,fit-content(100%))] relative shrink-0 w-full" data-node-id="3087:36653" data-name="Women by age ctn">
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[12px] items-center justify-self-stretch pt-[12px] pb-[12px] relative self-start shrink-0" data-node-id="3087:36654" data-name="Women by age card">
                          <div className="content-stretch flex items-start relative shrink-0" data-node-id="3087:36655" data-name="Faces">
                            <div className="mr-[-8px] overflow-clip relative rounded-[16px] shrink-0 size-[28px]" data-node-id="3087:36656" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36656;1019:6502" data-name="Vector">
                                <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36656;1019:6503" data-name="Group">
                                  <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36656;1019:6504" data-name="Group">
                                    <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36656;1019:6505" data-name="Group">
                                      <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36656;1019:6506" data-name="Group">
                                        <div className="absolute inset-[40.64%_15.98%_12.62%_14.99%]" data-node-id="I3087:36656;1019:6507" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup34} />
                                        </div>
                                        <div className="absolute inset-[12.88%_21.51%_54.7%_27.27%]" data-node-id="I3087:36656;1019:6510" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup35} />
                                        </div>
                                        <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:36656;1019:6513" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup36} />
                                        </div>
                                        <div className="absolute inset-[33.95%_29.08%_61.75%_51.97%]" data-node-id="I3087:36656;1019:6515" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup37} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="overflow-clip relative rounded-[16px] shrink-0 size-[28px]" data-node-id="3087:36657" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36657;1019:6624" data-name="Vector">
                                <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36657;1019:6625" data-name="Group">
                                  <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36657;1019:6626" data-name="Group">
                                    <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36657;1019:6627" data-name="Group">
                                      <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36657;1019:6628" data-name="Group">
                                        <div className="absolute inset-[39.65%_16.03%_12%_15.99%]" data-node-id="I3087:36657;1019:6629" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup38} />
                                        </div>
                                        <div className="absolute inset-[15.49%_29.04%_54.89%_32.97%]" data-node-id="I3087:36657;1019:6632" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup39} />
                                        </div>
                                        <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:36657;1019:6635" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup36} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative" data-node-id="3087:36658" data-name="Women by age ctn">
                            <div className="content-stretch flex gap-[8px] items-start relative shrink-0 whitespace-nowrap" data-node-id="3087:36659" data-name="Inner">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:36660">
                                Women by age
                              </p>
                              <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36661">
                                5 groups
                              </p>
                            </div>
                            <p className="font-['Geist'] font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:36662">
                              18–24 to 55+
                            </p>
                          </div>
                        </div>
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[12px] items-center justify-self-stretch pt-[12px] pb-[12px] relative self-start shrink-0" data-node-id="3087:36663" data-name="Men by age card">
                          <div className="content-stretch flex items-start relative shrink-0" data-node-id="3087:36664" data-name="Faces">
                            <div className="mr-[-8px] overflow-clip relative rounded-[16px] shrink-0 size-[28px]" data-node-id="3087:36665" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36665;1019:6624" data-name="Vector">
                                <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36665;1019:6625" data-name="Group">
                                  <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36665;1019:6626" data-name="Group">
                                    <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36665;1019:6627" data-name="Group">
                                      <div className="absolute contents inset-[15.49%_16.03%_12%_15.99%]" data-node-id="I3087:36665;1019:6628" data-name="Group">
                                        <div className="absolute inset-[39.65%_16.03%_12%_15.99%]" data-node-id="I3087:36665;1019:6629" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup38} />
                                        </div>
                                        <div className="absolute inset-[15.49%_29.04%_54.89%_32.97%]" data-node-id="I3087:36665;1019:6632" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup39} />
                                        </div>
                                        <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:36665;1019:6635" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup36} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="overflow-clip relative rounded-[16px] shrink-0 size-[28px]" data-node-id="3087:36666" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace1} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36666;1019:6672" data-name="Vector">
                                <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36666;1019:6673" data-name="Group">
                                  <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36666;1019:6674" data-name="Group">
                                    <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36666;1019:6675" data-name="Group">
                                      <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36666;1019:6676" data-name="Group">
                                        <div className="absolute inset-[37.31%_7.59%_12.84%_15.63%]" data-node-id="I3087:36666;1019:6677" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup40} />
                                        </div>
                                        <div className="absolute inset-[5.42%_28.12%_55.17%_23.94%]" data-node-id="I3087:36666;1019:6680" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup41} />
                                        </div>
                                        <div className="absolute inset-[27.83%_33.46%_60.23%_56.56%]" data-node-id="I3087:36666;1019:6683" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup42} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative" data-node-id="3087:36667" data-name="Men by age ctn">
                            <div className="content-stretch flex gap-[8px] items-start relative shrink-0 whitespace-nowrap" data-node-id="3087:36668" data-name="Men by age ctn">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:36669">
                                Men by age
                              </p>
                              <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36670">
                                5 groups
                              </p>
                            </div>
                            <p className="font-['Geist'] font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:36671">
                              18–24 to 55+
                            </p>
                          </div>
                        </div>
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[12px] items-center justify-self-stretch pt-[12px] pb-[12px] relative self-start shrink-0" data-node-id="3087:36672" data-name="Finance followers ctn">
                          <div className="content-stretch flex items-start relative shrink-0" data-node-id="3087:36673" data-name="Faces">
                            <div className="mr-[-8px] overflow-clip relative rounded-[16px] shrink-0 size-[28px]" data-node-id="3087:36674" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace1} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36674;1019:6672" data-name="Vector">
                                <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36674;1019:6673" data-name="Group">
                                  <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36674;1019:6674" data-name="Group">
                                    <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36674;1019:6675" data-name="Group">
                                      <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:36674;1019:6676" data-name="Group">
                                        <div className="absolute inset-[37.31%_7.59%_12.84%_15.63%]" data-node-id="I3087:36674;1019:6677" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup40} />
                                        </div>
                                        <div className="absolute inset-[5.42%_28.12%_55.17%_23.94%]" data-node-id="I3087:36674;1019:6680" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup41} />
                                        </div>
                                        <div className="absolute inset-[27.83%_33.46%_60.23%_56.56%]" data-node-id="I3087:36674;1019:6683" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup42} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="overflow-clip relative rounded-[14px] shrink-0 size-[28px]" data-node-id="3087:36675" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace2} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36675;1019:6734" data-name="Vector">
                                <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36675;1019:6735" data-name="Group">
                                  <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36675;1019:6736" data-name="Group">
                                    <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36675;1019:6737" data-name="Group">
                                      <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36675;1019:6738" data-name="Group">
                                        <div className="absolute inset-[40.78%_15.72%_10.52%_13.58%]" data-node-id="I3087:36675;1019:6739" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup43} />
                                        </div>
                                        <div className="absolute inset-[11.8%_25.96%_55.42%_33.84%]" data-node-id="I3087:36675;1019:6742" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup44} />
                                        </div>
                                        <div className="absolute inset-[28.08%_31.71%_58.48%_51.1%]" data-node-id="I3087:36675;1019:6745" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup45} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative" data-node-id="3087:36676" data-name="Finance followers wrap">
                            <div className="content-stretch flex gap-[8px] items-start relative shrink-0 whitespace-nowrap" data-node-id="3087:36677" data-name="Finance followers ctn">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:36678">
                                Finance followers
                              </p>
                              <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36679">
                                1 group
                              </p>
                            </div>
                            <p className="font-['Geist'] font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:36680">
                              Into finance politics and reaction comments
                            </p>
                          </div>
                        </div>
                        <div className="content-stretch flex gap-[12px] items-center justify-self-stretch py-[12px] relative self-start shrink-0" data-node-id="3087:36681" data-name="News and investing ctn">
                          <div className="content-stretch flex items-start relative shrink-0" data-node-id="3087:36682" data-name="Faces">
                            <div className="mr-[-8px] overflow-clip relative rounded-[14px] shrink-0 size-[28px]" data-node-id="3087:36683" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace2} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36683;1019:6734" data-name="Vector">
                                <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36683;1019:6735" data-name="Group">
                                  <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36683;1019:6736" data-name="Group">
                                    <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36683;1019:6737" data-name="Group">
                                      <div className="absolute contents inset-[11.8%_15.72%_10.52%_13.58%]" data-node-id="I3087:36683;1019:6738" data-name="Group">
                                        <div className="absolute inset-[40.78%_15.72%_10.52%_13.58%]" data-node-id="I3087:36683;1019:6739" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup43} />
                                        </div>
                                        <div className="absolute inset-[11.8%_25.96%_55.42%_33.84%]" data-node-id="I3087:36683;1019:6742" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup44} />
                                        </div>
                                        <div className="absolute inset-[28.08%_31.71%_58.48%_51.1%]" data-node-id="I3087:36683;1019:6745" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup45} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="overflow-clip relative rounded-[16px] shrink-0 size-[28px]" data-node-id="3087:36684" data-name="Person/Face">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace} />
                              <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:36684;1019:6502" data-name="Vector">
                                <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36684;1019:6503" data-name="Group">
                                  <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36684;1019:6504" data-name="Group">
                                    <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36684;1019:6505" data-name="Group">
                                      <div className="absolute contents inset-[12.88%_15.98%_12.63%_14.99%]" data-node-id="I3087:36684;1019:6506" data-name="Group">
                                        <div className="absolute inset-[40.64%_15.98%_12.62%_14.99%]" data-node-id="I3087:36684;1019:6507" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup34} />
                                        </div>
                                        <div className="absolute inset-[12.88%_21.51%_54.7%_27.27%]" data-node-id="I3087:36684;1019:6510" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup35} />
                                        </div>
                                        <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:36684;1019:6513" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup36} />
                                        </div>
                                        <div className="absolute inset-[33.95%_29.08%_61.75%_51.97%]" data-node-id="I3087:36684;1019:6515" data-name="Group">
                                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup37} />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[2px] items-start min-w-px relative" data-node-id="3087:36685" data-name="News and investing ctn">
                            <div className="content-stretch flex gap-[8px] items-start relative shrink-0 whitespace-nowrap" data-node-id="3087:36686" data-name="News and investing ctn">
                              <p className="font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:36687">
                                News and investing
                              </p>
                              <p className="font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36688">
                                1 group
                              </p>
                            </div>
                            <p className="font-['Geist'] font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:36689">
                              Into global news finance and investing
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] min-w-full relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[min-content]" data-node-id="3087:36690">
                        Groups are built from the public posts of 7.8M real accounts. Each group answers on its own, 72 answers to each question.
                      </p>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:36691" data-name="How they answered">
                    <div className="content-stretch flex flex-col items-start pb-[32px] relative shrink-0 w-full" data-node-id="3087:36692" data-name="Section title">
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:36693" data-name="Inner">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:36694">
                          03
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:36695">
                          How they answered
                        </p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[24px] items-start pb-[48px] relative shrink-0 w-full" data-node-id="3087:36696" data-name="Trust">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:36697" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] min-w-full relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:36698">
                          Only 36% say the logo feels trustworthy
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:36699">
                          Most aren’t sure. Without a name or a product people can’t judge it.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36700" data-name="Wrap">
                        <div className="pl-hov-dim content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36701" data-name="answers">
                          <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-node-id="3087:36702" data-name="answer-1">
                            <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-baseline relative shrink-0 w-full" data-node-id="3087:36703" data-name="label-row">
                              <p className="flex-[1_0_0] leading-[18px] min-w-px relative text-[14px] text-white" data-node-id="3087:36704">
                                Not sure
                              </p>
                              <p className="leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:36705">
                                likely 37 to 47
                              </p>
                              <p className="leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="3087:36706">
                                42%
                              </p>
                            </div>
                            <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:36707" data-name="bar">
                              <div className="absolute h-[18px] top-[2px] left-[42.706%] right-[0.531%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:36709" data-name="tick-run" />
                              <div className="pl-rv-bar absolute bg-gradient-to-r from-[#6e6e6e] h-[18px] left-0 rounded-[4px] to-[#9e9e9e] top-[2px] w-[41.91%]" style={{ "--i": 0 }} data-node-id="3087:36781" data-name="fill" />
                            </div>
                          </div>
                          <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-node-id="3087:36782" data-name="answer-2">
                            <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-baseline relative shrink-0 w-full" data-node-id="3087:36783" data-name="label-row">
                              <p className="flex-[1_0_0] leading-[18px] min-w-px relative text-[14px] text-white" data-node-id="3087:36784">
                                Feels trustworthy
                              </p>
                              <p className="leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:36785">
                                likely 31 to 43
                              </p>
                              <p className="leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="3087:36786">
                                36%
                              </p>
                            </div>
                            <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:36787" data-name="bar">
                              <div className="absolute h-[18px] top-[2px] left-[36.87%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:36789" data-name="tick-run" />
                              <div className="pl-rv-bar absolute bg-gradient-to-r from-[#00d492] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(0,212,146,0.5),0px_0px_4px_0px_rgba(0,212,146,0.9)] to-[#59e8b8] top-[2px] w-[36.074%]" style={{ "--i": 3 }} data-node-id="3087:36869" data-name="fill" />
                            </div>
                          </div>
                          <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-node-id="3087:36870" data-name="answer-3">
                            <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-baseline relative shrink-0 w-full" data-node-id="3087:36871" data-name="label-row">
                              <p className="flex-[1_0_0] leading-[18px] min-w-px relative text-[14px] text-white" data-node-id="3087:36872">
                                Doesn’t feel trustworthy
                              </p>
                              <p className="leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:36873">
                                likely 19 to 24
                              </p>
                              <p className="leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="3087:36874">
                                22%
                              </p>
                            </div>
                            <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:36875" data-name="bar">
                              <div className="absolute h-[18px] top-[2px] left-[22.812%] right-[0.531%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:36877" data-name="tick-run" />
                              <div className="pl-rv-bar absolute bg-gradient-to-r from-[#ff9954] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(255,178,122,0.5),0px_0px_4px_0px_rgba(255,178,122,0.9)] to-[#ffb27a] top-[2px] w-[22.016%]" data-node-id="3087:36974" data-name="fill" />
                            </div>
                          </div>
                        </div>
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:36975" data-name="Answer">
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:36976">
                            Each bar is the share of all 72 answers.
                          </p>
                        </div>
                      </div>
                      <div className="content-stretch flex flex-col gap-[32px] items-start pt-[24px] relative shrink-0 w-full" data-node-id="3087:36977" data-name="Findings">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:36978" data-name="Findings">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:36979" data-name="Findings">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:36980">
                              What we found
                            </p>
                            <div className="content-stretch flex flex-col font-['Geist'] font-normal gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:36981" data-name="List">
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:36982" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:36983">
                                  01
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:36984">
                                  <span className="leading-[20px] text-[14px]">42% weren’t sure.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` It was the most common answer to this question.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:36985" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:36986">
                                  02
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:36987">
                                  <span className="leading-[20px] text-[14px]">36% said yes.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` The best result in the study but still a minority.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:36988" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:36989">
                                  03
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:36990">
                                  <span className="leading-[20px] text-[14px]">22% said no.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Few rejected it outright. They had nothing to go on.`}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col gap-[24px] items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:37008" data-name="Click">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:37009" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] min-w-full relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:37010">
                          Only 14% would click an ad with this logo
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:37011">
                          More than half would scroll past. Nothing tells them what they’d get.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37012" data-name="Wrap">
                        <div className="pl-hov-dim content-stretch flex gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:37013" data-name="rings">
                          <div className="content-stretch flex flex-col gap-[12px] items-center relative shrink-0 flex-[240_1_0] min-w-0" data-node-id="3087:37014" data-name="would-click">
                            <div className="relative shrink-0 size-[120px]" data-node-id="3087:37015" data-name="ring">
                              <div className="absolute left-[6px] size-[108px] top-[6px]" data-node-id="3087:37016" data-name="track">
                                <div className="absolute inset-[-3.7%]">
                                  <img alt="" className="block max-w-none size-full" src={imgTrack} />
                                </div>
                              </div>
                              <div className="pl-rv-ring absolute left-[2px] size-[116px] top-[2px]" style={{ "--i": 0 }} data-node-id="3087:37017" data-name="share">
                                <div className="absolute bottom-[77.48%] left-1/2 right-[11.47%] top-0">
                                  <img alt="" className="block max-w-none size-full" src={imgShare} />
                                </div>
                              </div>
                              <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Geist'] font-medium h-[20px] leading-[20px] left-[60px] text-[22px] text-center text-white top-[50px] w-[120px]" style={{ "--i": 0 }} data-count="14" data-count-suffix="%" data-node-id="3087:37018">
                                14%
                              </p>
                            </div>
                            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] h-[40px] items-center leading-[18px] overflow-clip relative shrink-0 text-[14px]" data-node-id="3087:37019" data-name="label">
                              <p className="flex-[1_0_0] min-h-px relative text-white w-[75px]" data-node-id="3087:37020">
                                Would click
                              </p>
                              <p className="relative shrink-0 text-[#9e9e9e] whitespace-nowrap" data-node-id="3087:37021">
                                likely 11 to 17
                              </p>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-col gap-[12px] items-center relative shrink-0 flex-[240_1_0] min-w-0" data-node-id="3087:37022" data-name="not-sure">
                            <div className="relative shrink-0 size-[120px]" data-node-id="3087:37023" data-name="ring">
                              <div className="absolute left-[6px] size-[108px] top-[6px]" data-node-id="3087:37024" data-name="track">
                                <div className="absolute inset-[-3.7%]">
                                  <img alt="" className="block max-w-none size-full" src={imgTrack} />
                                </div>
                              </div>
                              <div className="pl-rv-ring absolute left-[2px] size-[116px] top-[2px]" style={{ "--i": 3 }} data-node-id="3087:37025" data-name="share">
                                <div className="absolute bottom-[34.55%] left-1/2 right-0 top-0">
                                  <img alt="" className="block max-w-none size-full" src={imgShare1} />
                                </div>
                              </div>
                              <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Geist'] font-medium h-[20px] leading-[20px] left-[60px] text-[22px] text-center text-white top-[50px] w-[120px]" style={{ "--i": 3 }} data-count="30" data-count-suffix="%" data-node-id="3087:37026">
                                30%
                              </p>
                            </div>
                            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] h-[40px] items-center leading-[18px] overflow-clip relative shrink-0 text-[14px]" data-node-id="3087:37027" data-name="label">
                              <p className="flex-[1_0_0] min-h-px relative text-white w-[55px]" data-node-id="3087:37028">
                                Not sure
                              </p>
                              <p className="relative shrink-0 text-[#9e9e9e] whitespace-nowrap" data-node-id="3087:37029">
                                likely 25 to 37
                              </p>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-col gap-[12px] items-center relative shrink-0 flex-[240_1_0] min-w-0" data-node-id="3087:37030" data-name="wouldn-t-click">
                            <div className="relative shrink-0 size-[120px]" data-node-id="3087:37031" data-name="ring">
                              <div className="absolute left-[6px] size-[108px] top-[6px]" data-node-id="3087:37032" data-name="track">
                                <div className="absolute inset-[-3.7%]">
                                  <img alt="" className="block max-w-none size-full" src={imgTrack} />
                                </div>
                              </div>
                              <div className="pl-rv-ring absolute left-[2px] size-[116px] top-[2px]" style={{ "--i": 6 }} data-node-id="3087:37033" data-name="share">
                                <div className="absolute inset-[0_0_0_31.59%]">
                                  <img alt="" className="block max-w-none size-full" src={imgShare2} />
                                </div>
                              </div>
                              <p className="-translate-x-1/2 [word-break:break-word] absolute font-['Geist'] font-medium h-[20px] leading-[20px] left-[60px] text-[22px] text-center text-white top-[50px] w-[120px]" style={{ "--i": 6 }} data-count="56" data-count-suffix="%" data-node-id="3087:37034">
                                56%
                              </p>
                            </div>
                            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] h-[40px] items-center leading-[18px] overflow-clip relative shrink-0 text-[14px]" data-node-id="3087:37035" data-name="label">
                              <p className="flex-[1_0_0] min-h-px relative text-white w-[91px]" data-node-id="3087:37036">
                                Wouldn’t click
                              </p>
                              <p className="relative shrink-0 text-[#9e9e9e] whitespace-nowrap" data-node-id="3087:37037">
                                likely 48 to 61
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37038" data-name="Answer">
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:37039">
                            Each ring is the share of all 72 answers.
                          </p>
                        </div>
                      </div>
                      <div className="content-stretch flex flex-col gap-[32px] items-start pt-[24px] relative shrink-0 w-full" data-node-id="3087:37040" data-name="Findings">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37041" data-name="Findings">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:37042" data-name="Findings">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:37043">
                              What we found
                            </p>
                            <div className="content-stretch flex flex-col font-['Geist'] font-normal gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37044" data-name="List">
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37045" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37046">
                                  01
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37047">
                                  <span className="leading-[20px] text-[14px]">56% would not click.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` It was the most common answer.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37048" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37049">
                                  02
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37050">
                                  <span className="leading-[20px] text-[14px]">30% weren’t sure.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` They’d need more than the mark to decide.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37051" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37052">
                                  03
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37053">
                                  <span className="leading-[20px] text-[14px]">14% would click.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Fewer than trust it, so even some who trust it wouldn’t act.`}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col gap-[24px] items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:37071" data-name="Crypto fit">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:37072" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] min-w-full relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:37073">
                          30% think it fits a crypto or finance brand
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:37074">
                          Most don’t see finance in it. The shape reads as a general app icon.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37075" data-name="Wrap">
                        <div className="h-[98px] relative shrink-0 w-[474px]" data-node-id="3087:37076" data-name="cubes">
                          <div className="pl-rv-pop absolute h-[30px] left-[14.02px] top-[62px] w-[51.96px]" style={{ "--i": 0 }} data-node-id="3087:37077" data-name="Vector">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
                          </div>
                          <div className="pl-rv-pop absolute left-0 size-px top-[-20px]" style={{ "--i": 0 }} data-node-id="3087:37078">
                            <div className="absolute inset-[0_-6498%_-11060%_0]">
                              <img alt="" className="block max-w-none size-full" src={imgFrame554} />
                            </div>
                          </div>
                          <p className="pl-rv-pop [word-break:break-word] absolute font-['Geist'] font-medium leading-[20px] left-[25px] text-[14px] text-[color:var(--text\/primary,white)] top-[15px] whitespace-nowrap" style={{ "--i": 0 }} data-node-id="3087:37082">
                            30%
                          </p>
                          <div className="pl-rv-pop absolute h-[30px] left-[138px] top-[62px] w-[51.96px]" style={{ "--i": 3 }} data-node-id="3087:37083" data-name="Vector">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
                          </div>
                          <div className="pl-rv-pop absolute left-0 size-px top-[-20px]" style={{ "--i": 3 }} data-node-id="3087:37084">
                            <div className="absolute inset-[0_-18898%_-11060%_0]">
                              <img alt="" className="block max-w-none size-full" src={imgFrame260} />
                            </div>
                          </div>
                          <p className="pl-rv-pop [word-break:break-word] absolute font-['Geist'] font-medium leading-[20px] left-[150px] text-[14px] text-[color:var(--text\/primary,white)] top-0 whitespace-nowrap" style={{ "--i": 3 }} data-node-id="3087:37088">
                            44%
                          </p>
                          <div className="pl-rv-pop absolute left-0 size-px top-[-20px]" style={{ "--i": 6 }} data-node-id="3087:37089">
                            <div className="absolute inset-[0_-12698%_-11060%_0]">
                              <img alt="" className="block max-w-none size-full" src={imgFrame736} />
                            </div>
                          </div>
                          <div className="pl-rv-pop absolute h-[30px] left-[76px] top-[62px] w-[51.96px]" style={{ "--i": 6 }} data-node-id="3087:37093" data-name="Vector">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgVector} />
                          </div>
                          <p className="pl-rv-pop [word-break:break-word] absolute font-['Geist'] font-medium leading-[20px] left-[88px] text-[14px] text-[color:var(--text\/primary,white)] top-[19px] whitespace-nowrap" style={{ "--i": 6 }} data-node-id="3087:37094">
                            26%
                          </p>
                          <div className="pl-rv-pop absolute content-stretch flex flex-col gap-[8px] h-[76px] items-start left-[214px] top-[2px]" style={{ "--i": 9 }} data-node-id="3087:37095" data-name="legend">
                            <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-h-px relative" data-node-id="3087:37096" data-name="fits-finance">
                              <div className="content-stretch flex gap-[4px] items-center relative shrink-0 w-[104px]" data-node-id="3087:37097" data-name="answer">
                                <div className="h-[12px] relative shrink-0 w-[12.83px]" data-node-id="3087:37098">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFrame2147263918} />
                                </div>
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:37103">
                                  Fits finance
                                </p>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] text-right w-[32px]" data-node-id="3087:37104">
                                30%
                              </p>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:37105">
                                likely 23 to 38
                              </p>
                            </div>
                            <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-h-px relative" data-node-id="3087:37106" data-name="not-sure">
                              <div className="content-stretch flex gap-[4px] items-center relative shrink-0 w-[104px]" data-node-id="3087:37107" data-name="answer">
                                <div className="h-[12px] relative shrink-0 w-[12.83px]" data-node-id="3087:37108">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFrame2147229883} />
                                </div>
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:37113">
                                  Not sure
                                </p>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] text-right w-[32px]" data-node-id="3087:37114">
                                26%
                              </p>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:37115">
                                likely 21 to 33
                              </p>
                            </div>
                            <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-h-px relative" data-node-id="3087:37116" data-name="doesn-t-fit">
                              <div className="content-stretch flex gap-[4px] items-center relative shrink-0 w-[104px]" data-node-id="3087:37117" data-name="answer">
                                <div className="h-[12px] relative shrink-0 w-[12.83px]" data-node-id="3087:37118">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFrame2147263916} />
                                </div>
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:37123">
                                  Doesn’t fit
                                </p>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] text-right w-[32px]" data-node-id="3087:37124">
                                44%
                              </p>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:37125">
                                likely 37 to 52
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37126" data-name="Answer">
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:37127">
                            Each cube is the share of all 72 answers.
                          </p>
                        </div>
                      </div>
                      <div className="content-stretch flex flex-col gap-[32px] items-start pt-[24px] relative shrink-0 w-full" data-node-id="3087:37128" data-name="Findings">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37129" data-name="Findings">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:37130" data-name="Findings">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:37131">
                              What we found
                            </p>
                            <div className="content-stretch flex flex-col font-['Geist'] font-normal gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37132" data-name="List">
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37133" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37134">
                                  01
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37135">
                                  <span className="leading-[20px] text-[14px]">44% said it doesn’t fit.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Many called it an app or software icon.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37136" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37137">
                                  02
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37138">
                                  <span className="leading-[20px] text-[14px]">30% said it fits.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Finance and news followers saw it most at 39%.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37139" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37140">
                                  03
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37141">
                                  <span className="leading-[20px] text-[14px]">26% weren’t sure.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` The mark gives no hint of the category.`}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col gap-[24px] items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:37159" data-name="Sign up">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:37160" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] min-w-full relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:37161">
                          Only 9% would sign up for a crypto platform with this logo
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:37162">
                          The weakest result. People won’t trust money to a mark they can’t place.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37163" data-name="Wrap">
                        <div className="content-stretch flex gap-[16px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:37164" data-name="Inner">
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-px overflow-clip relative" data-node-id="3087:37165" data-name="Wrap">
                            <div className="bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid h-[180px] overflow-clip relative rounded-[10px] shrink-0 w-full" data-node-id="3087:37166" data-name="Card">
                              <div className="pl-rv-fade absolute bg-[var(--accent\/green,rgba(0,212,146,0.07))] h-[6px] left-[-1px] right-[-1.67px] top-[159px]" style={{ "--i": 14 }} data-node-id="3087:37167" data-name="Bar" />
                              <div className="pl-rv-fade absolute bg-[var(--accent\/green,rgba(0,212,146,0.25))] h-px left-[-1px] right-[-1.67px] top-[165px]" style={{ "--i": 14 }} data-node-id="3087:37168" data-name="Line" />
                              <div className="pl-rv-fade absolute bg-[var(--accent\/green,rgba(0,212,146,0.25))] h-px left-[-1px] right-[-1.67px] top-[159px]" style={{ "--i": 14 }} data-node-id="3087:37169" data-name="Line" />
                              <div className="pl-rv-col absolute bg-[rgba(0,212,146,0.45)] h-[16px] left-[-1px] right-[-1.67px] rounded-bl-[10px] rounded-br-[10px] top-[163px]" style={{ "--i": 0, transformOrigin: "50% calc(100% - 4px)" }} data-node-id="3087:37170" data-name="Bar" />
                              <div className="pl-rv-fade absolute bg-[var(--accent\/green,#00d492)] h-[2px] left-[-1px] right-[-1.67px] top-[163px]" style={{ "--i": 12 }} data-node-id="3087:37171" data-name="Line" />
                              <div className="absolute content-stretch flex flex-col gap-[2px] items-start left-[11px] overflow-clip top-[11px]" data-node-id="3087:37172" data-name="Wrap">
                                <div className="content-stretch flex gap-[6px] items-baseline overflow-clip relative shrink-0" data-node-id="3087:37173" data-name="Inner">
                                  <p className="[word-break:break-word] font-['Geist'] font-medium leading-[20px] relative shrink-0 text-[22px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" style={{ "--i": 0 }} data-count="9" data-count-suffix="%" data-node-id="3087:37174">
                                    9%
                                  </p>
                                </div>
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37176">
                                  likely 8 to 11
                                </p>
                              </div>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:37177">
                              Yes
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-px overflow-clip relative" data-node-id="3087:37178" data-name="Wrap">
                            <div className="bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid h-[180px] overflow-clip relative rounded-[10px] shrink-0 w-full" data-node-id="3087:37179" data-name="Card">
                              <div className="pl-rv-fade absolute bg-[rgba(255,255,255,0.07)] h-[15px] left-[-1px] right-[-1.67px] top-[121px]" style={{ "--i": 17 }} data-node-id="3087:37180" data-name="Bar" />
                              <div className="pl-rv-fade absolute bg-[rgba(255,255,255,0.25)] h-px left-[-1px] right-[-1.67px] top-[136px]" style={{ "--i": 17 }} data-node-id="3087:37181" data-name="Line" />
                              <div className="pl-rv-fade absolute bg-[rgba(255,255,255,0.25)] h-px left-[-1px] right-[-1.67px] top-[121px]" style={{ "--i": 17 }} data-node-id="3087:37182" data-name="Line" />
                              <div className="pl-rv-col absolute bg-gradient-to-b from-[rgba(255,255,255,0.24)] h-[49px] left-[-1px] right-[-1.67px] rounded-bl-[10px] rounded-br-[10px] to-[rgba(255,255,255,0)] top-[130px]" style={{ "--i": 3, transformOrigin: "50% calc(100% - 4px)" }} data-node-id="3087:37183" data-name="Bar" />
                              <div className="pl-rv-fade absolute bg-[rgba(255,255,255,0.6)] h-[2px] left-[-1px] right-[-1.67px] top-[130px]" style={{ "--i": 15 }} data-node-id="3087:37184" data-name="Line" />
                              <div className="absolute content-stretch flex flex-col gap-[2px] items-start left-[11px] overflow-clip top-[11px]" data-node-id="3087:37185" data-name="Wrap">
                                <div className="content-stretch flex gap-[6px] items-baseline overflow-clip relative shrink-0" data-node-id="3087:37186" data-name="Inner">
                                  <p className="[word-break:break-word] font-['Geist'] font-medium leading-[20px] relative shrink-0 text-[22px] text-[color:var(--text\/primary,white)] whitespace-nowrap" style={{ "--i": 3 }} data-count="27" data-count-suffix="%" data-node-id="3087:37187">
                                    27%
                                  </p>
                                </div>
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37189">
                                  likely 24 to 32
                                </p>
                              </div>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:37190">
                              Not sure
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[12px] items-start min-w-px overflow-clip relative" data-node-id="3087:37191" data-name="Wrap">
                            <div className="bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid h-[180px] overflow-clip relative rounded-[10px] shrink-0 w-full" data-node-id="3087:37192" data-name="Card">
                              <div className="pl-rv-fade absolute bg-[var(--accent\/orange,rgba(255,153,84,0.07))] h-[18px] left-[-1px] right-[-1.67px] top-[57px]" style={{ "--i": 20 }} data-node-id="3087:37193" data-name="Bar" />
                              <div className="pl-rv-fade absolute bg-[var(--accent\/orange,rgba(255,153,84,0.25))] h-px left-[-1px] right-[-1.67px] top-[75px]" style={{ "--i": 20 }} data-node-id="3087:37194" data-name="Line" />
                              <div className="pl-rv-fade absolute bg-[var(--accent\/orange,rgba(255,153,84,0.25))] h-px left-[-1px] right-[-1.67px] top-[57px]" style={{ "--i": 20 }} data-node-id="3087:37195" data-name="Line" />
                              <div className="pl-rv-col absolute bg-[rgba(255,153,84,0.45)] h-[115px] left-[-1px] right-[-1.67px] rounded-bl-[10px] rounded-br-[10px] top-[64px]" style={{ "--i": 6, transformOrigin: "50% calc(100% - 4px)" }} data-node-id="3087:37196" data-name="Bar" />
                              <div className="pl-rv-fade absolute bg-[var(--accent\/orange,#ff9954)] h-[2px] left-[-1px] right-[-1.67px] top-[64px]" style={{ "--i": 18 }} data-node-id="3087:37197" data-name="Line" />
                              <div className="absolute content-stretch flex flex-col gap-[2px] items-start left-[11px] overflow-clip top-[11px]" data-node-id="3087:37198" data-name="Wrap">
                                <div className="content-stretch flex gap-[6px] items-baseline overflow-clip relative shrink-0" data-node-id="3087:37199" data-name="Inner">
                                  <p className="[word-break:break-word] font-['Geist'] font-medium leading-[20px] relative shrink-0 text-[22px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" style={{ "--i": 6 }} data-count="64" data-count-suffix="%" data-node-id="3087:37200">
                                    64%
                                  </p>
                                </div>
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37202">
                                  likely 58 to 68
                                </p>
                              </div>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:37203">
                              No
                            </p>
                          </div>
                        </div>
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37204" data-name="Answer">
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:37205">
                            Each column is the share of all 72 answers. The shaded band is the likely range.
                          </p>
                        </div>
                      </div>
                      <div className="content-stretch flex flex-col gap-[32px] items-start pt-[24px] relative shrink-0 w-full" data-node-id="3087:37206" data-name="Findings">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37207" data-name="Findings">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:37208" data-name="Findings">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:37209">
                              What we found
                            </p>
                            <div className="content-stretch flex flex-col font-['Geist'] font-normal gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37210" data-name="List">
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37211" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37212">
                                  01
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37213">
                                  <span className="leading-[20px] text-[14px]">64% would not sign up.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Older groups cited risk and no explanation.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37214" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37215">
                                  02
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37216">
                                  <span className="leading-[20px] text-[14px]">27% weren’t sure.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` They wanted to know who runs it first.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37217" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37218">
                                  03
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37219">
                                  <span className="leading-[20px] text-[14px]">9% would sign up.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Women 55+ were lowest at 3%.`}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col gap-[24px] items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:37237" data-name="What it suggests">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:37238" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] min-w-full relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:37239">
                          48% read it as modern and minimal
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:37240">
                          The look lands. What it stands for doesn’t come through.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37241" data-name="Answer">
                        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37242" data-name="Answer">
                          <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37243" data-name="Answer">
                            <div className="content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:37244" data-name="Inner">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="3087:37245" data-name="Answer">
                                <p className="leading-[18px] relative shrink-0 text-[14px] text-white" data-node-id="3087:37246">
                                  Modern and minimal
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[#9e9e9e] text-[12px]" data-node-id="3087:37247">
                                  48%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:37248" data-name="Wrap">
                                <div className="absolute inset-0 overflow-clip" data-node-id="3087:37249" data-name="Chart">
                                  <div className="absolute h-[18px] top-[2px] left-[48.541%] right-[0.133%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0 3px, transparent 3px 6px)' }} data-node-id="3087:37250" data-name="Bar-run" />
                                </div>
                                <div className="pl-rv-bar absolute bg-[var(--accent\/blue,#5eabff)] h-[17px] left-px rounded-[4px] top-[3px] w-[47.878%]" data-node-id="3087:37315" data-name="Bar" />
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:37316" data-name="Too vague ctn">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="3087:37317" data-name="Too vague wrap">
                                <p className="leading-[18px] relative shrink-0 text-[14px] text-white" data-node-id="3087:37318">
                                  Too vague to say
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[#9e9e9e] text-[12px]" data-node-id="3087:37319">
                                  28%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:37320" data-name="Wrap">
                                <div className="absolute inset-0 overflow-clip" data-node-id="3087:37321" data-name="Chart">
                                  <div className="absolute h-[18px] top-[2px] left-[28.647%] right-[0.133%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0 3px, transparent 3px 6px)' }} data-node-id="3087:37322" data-name="Bar-run" />
                                </div>
                                <div className="pl-rv-bar absolute bg-[var(--accent\/blue,#5eabff)] h-[17px] left-px rounded-[4px] top-[3px] w-[27.984%]" data-node-id="3087:37412" data-name="Bar" />
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:37413" data-name="Creative ctn">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="3087:37414" data-name="Creative wrap">
                                <p className="leading-[18px] relative shrink-0 text-[14px] text-white" data-node-id="3087:37415">
                                  Creative and bold
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[#9e9e9e] text-[12px]" data-node-id="3087:37416">
                                  14%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:37417" data-name="Wrap">
                                <div className="absolute inset-0 overflow-clip" data-node-id="3087:37418" data-name="Chart">
                                  <div className="absolute h-[18px] top-[2px] left-[14.589%] right-[0.663%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0 3px, transparent 3px 6px)' }} data-node-id="3087:37419" data-name="Bar-run" />
                                </div>
                                <div className="pl-rv-bar absolute bg-[var(--accent\/blue,#5eabff)] h-[17px] left-px rounded-[4px] top-[3px] w-[13.926%]" data-node-id="3087:37526" data-name="Bar" />
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:37527" data-name="Established ctn">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal items-start justify-between overflow-clip relative shrink-0 w-full whitespace-nowrap" data-node-id="3087:37528" data-name="Established wrap">
                                <p className="leading-[18px] relative shrink-0 text-[14px] text-white" data-node-id="3087:37529">
                                  Established and solid
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[#9e9e9e] text-[12px]" data-node-id="3087:37530">
                                  10%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:37531" data-name="Wrap">
                                <div className="absolute inset-0 overflow-clip" data-node-id="3087:37532" data-name="Chart">
                                  <div className="absolute h-[18px] top-[2px] left-[10.61%] right-[0.663%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.1) 0 3px, transparent 3px 6px)' }} data-node-id="3087:37533" data-name="Bar-run" />
                                </div>
                                <div className="pl-rv-bar absolute bg-[var(--accent\/blue,#5eabff)] h-[17px] left-px rounded-[4px] top-[3px] w-[9.947%]" data-node-id="3087:37645" data-name="Bar" />
                              </div>
                            </div>
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:37646">
                            Each bar is the share of all 72 answers that chose it, in the order they were offered.
                          </p>
                        </div>
                      </div>
                      <div className="content-stretch flex flex-col gap-[32px] items-start pt-[24px] relative shrink-0 w-full" data-node-id="3087:37647" data-name="Findings">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37648" data-name="Findings">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:37649" data-name="Findings">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:37650">
                              What we found
                            </p>
                            <div className="content-stretch flex flex-col font-['Geist'] font-normal gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37651" data-name="List">
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37652" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37653">
                                  01
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37654">
                                  <span className="leading-[20px] text-[14px]">48% chose modern and minimal.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` It was the clear top answer, likely 43 to 52.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37655" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37656">
                                  02
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37657">
                                  <span className="leading-[20px] text-[14px]">28% said it’s too vague to say.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` The second most common answer.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:37658" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:37659">
                                  03
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:37660">
                                  <span className="leading-[20px] text-[14px]">10% said established and solid.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Few see an established brand behind it.`}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:37675" data-name="Groups">
                    <div className="content-stretch flex flex-col items-start pb-[32px] relative shrink-0 w-full" data-node-id="3087:37676" data-name="Section title">
                      <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:37677" data-name="Inner">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:37678">
                          04
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:37679">
                          How each group did
                        </p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0 w-full" data-node-id="3087:37680" data-name="Group scores">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:37681" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] min-w-full relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-[min-content]" data-node-id="3087:37682">
                          Men 25–34 are the most open to it and Women 55+ the least
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:37683">
                          All 12 groups land within 13 points. No single group carries the result.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37684" data-name="Wrap">
                        <div className="content-stretch flex flex-col gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:37685" data-name="Inner">
                          <div className="content-stretch flex flex-col gap-[20px] items-start relative shrink-0 w-full" data-node-id="3087:37686" data-name="Wrap">
                            <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:37687" data-name="Group ranking">
                              <div className="[word-break:break-word] border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex font-['Geist'] font-normal gap-[24px] items-center leading-[16px] pb-[11px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:37688" data-name="header">
                                <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-w-0 relative" data-node-id="3087:37689" data-name="group and score">
                                  <p className="relative shrink-0 w-[198px]" data-node-id="3087:37690">
                                    Group
                                  </p>
                                  <p className="relative flex-[1_0_0] min-w-0" data-node-id="3087:37691">
                                    Score out of 100
                                  </p>
                                </div>
                                <div className="content-stretch flex gap-[8px] items-center relative shrink-0 text-right" data-node-id="3087:37692" data-name="answers">
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37693">
                                    Trust
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37694">
                                    Click
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37695">
                                    Fits
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37696">
                                    Sign up
                                  </p>
                                </div>
                              </div>
                              <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:37697" data-name="Everyone row">
                                <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-w-0 relative" data-node-id="3087:37698" data-name="group and score">
                                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[198px]" data-node-id="3087:37699" data-name="group-cell">
                                    <div className="bg-[rgba(255,255,255,0.06)] content-stretch flex items-center justify-center relative rounded-[12px] shrink-0 size-[24px]" data-node-id="3087:37700" data-name="everyone-avatar">
                                      <div className="relative shrink-0 size-[14px]" data-node-id="3087:37701" data-name="Linear / Users / Users Group Rounded">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearUsersUsersGroupRounded2} />
                                      </div>
                                    </div>
                                    <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start relative shrink-0" data-node-id="3087:37702" data-name="text">
                                      <p className="flex-[1_0_0] leading-[18px] min-h-px relative text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:37703">
                                        Everyone
                                      </p>
                                      <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37704">
                                        12 groups
                                      </p>
                                    </div>
                                  </div>
                                  <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-w-0 relative" data-node-id="3087:37705" data-name="score-cell">
                                    <div className="h-[22px] relative flex-[1_0_0] min-w-0" data-node-id="3087:37706" data-name="bar">
                                      <div className="absolute inset-0" data-node-id="3087:37707" data-name="track">
                                        <div className="absolute h-[18px] top-[2px] left-[24%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:37708" data-name="tick-run" />
                                      </div>
                                      <div className="pl-rv-bar absolute bg-gradient-to-r from-[#6e6e6e] h-[18px] left-0 rounded-[4px] to-[#9e9e9e] top-[2px] w-[22%]" style={{ "--i": 0 }} data-node-id="3087:37734" data-name="fill" />
                                    </div>
                                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] text-right w-[40px]" style={{ "--i": 0 }} data-count="22" data-node-id="3087:37735">
                                      22
                                    </p>
                                  </div>
                                </div>
                                <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-center leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right" data-node-id="3087:37736" data-name="answers">
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37737">
                                    36%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37738">
                                    14%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37739">
                                    30%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37740">
                                    9%
                                  </p>
                                </div>
                              </div>
                              <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:37741" data-name="Men 25–34 row">
                                <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-w-0 relative" data-node-id="3087:37742" data-name="group and score">
                                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[198px]" data-node-id="3087:37743" data-name="group-cell">
                                    <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="9" />
                                    <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start relative shrink-0" data-node-id="3087:37745" data-name="text">
                                      <p className="flex-[1_0_0] leading-[18px] min-h-px relative text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:37746">
                                        Men 25–34
                                      </p>
                                      <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37747">
                                        Less likely parents
                                      </p>
                                    </div>
                                  </div>
                                  <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-w-0 relative" data-node-id="3087:37748" data-name="score-cell">
                                    <div className="h-[22px] relative flex-[1_0_0] min-w-0" data-node-id="3087:37749" data-name="bar">
                                      <div className="absolute inset-0" data-node-id="3087:37750" data-name="track">
                                        <div className="absolute h-[18px] top-[2px] left-[30%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:37751" data-name="tick-run" />
                                      </div>
                                      <div className="pl-rv-bar absolute bg-gradient-to-r from-[#00d492] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(0,212,146,0.5),0px_0px_4px_0px_rgba(0,212,146,0.9)] to-[#59e8b8] top-[2px] w-[29%]" style={{ "--i": 2 }} data-node-id="3087:37775" data-name="fill" />
                                    </div>
                                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] text-right w-[40px]" style={{ "--i": 2 }} data-count="29" data-node-id="3087:37776">
                                      29
                                    </p>
                                  </div>
                                </div>
                                <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-center leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right" data-node-id="3087:37777" data-name="answers">
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37778">
                                    43%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37779">
                                    18%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37780">
                                    38%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37781">
                                    16%
                                  </p>
                                </div>
                              </div>
                              <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:37782" data-name="Men 18–24 row">
                                <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-w-0 relative" data-node-id="3087:37783" data-name="group and score">
                                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[198px]" data-node-id="3087:37784" data-name="group-cell">
                                    <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="12" />
                                    <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start relative shrink-0" data-node-id="3087:37786" data-name="text">
                                      <p className="flex-[1_0_0] leading-[18px] min-h-px relative text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:37787">
                                        Men 18–24
                                      </p>
                                      <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37788">
                                        All interests
                                      </p>
                                    </div>
                                  </div>
                                  <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-w-0 relative" data-node-id="3087:37789" data-name="score-cell">
                                    <div className="h-[22px] relative flex-[1_0_0] min-w-0" data-node-id="3087:37790" data-name="bar">
                                      <div className="absolute inset-0" data-node-id="3087:37791" data-name="track">
                                        <div className="absolute h-[18px] top-[2px] left-[30%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:37792" data-name="tick-run" />
                                      </div>
                                      <div className="pl-rv-bar absolute bg-gradient-to-r from-[#00d492] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(0,212,146,0.5),0px_0px_4px_0px_rgba(0,212,146,0.9)] to-[#59e8b8] top-[2px] w-[28%]" style={{ "--i": 4 }} data-node-id="3087:37816" data-name="fill" />
                                    </div>
                                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] text-right w-[40px]" style={{ "--i": 4 }} data-count="28" data-node-id="3087:37817">
                                      28
                                    </p>
                                  </div>
                                </div>
                                <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-center leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right" data-node-id="3087:37818" data-name="answers">
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37819">
                                    41%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37820">
                                    17%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37821">
                                    39%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37822">
                                    16%
                                  </p>
                                </div>
                              </div>
                              <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:37823" data-name="News and investing row">
                                <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-w-0 relative" data-node-id="3087:37824" data-name="group and score">
                                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[198px]" data-node-id="3087:37825" data-name="group-cell">
                                    <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="14" />
                                    <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start relative shrink-0" data-node-id="3087:37827" data-name="text">
                                      <p className="flex-[1_0_0] leading-[18px] min-h-px relative text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:37828">
                                        News and investing
                                      </p>
                                      <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37829">
                                        Global news and finance
                                      </p>
                                    </div>
                                  </div>
                                  <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-w-0 relative" data-node-id="3087:37830" data-name="score-cell">
                                    <div className="h-[22px] relative flex-[1_0_0] min-w-0" data-node-id="3087:37831" data-name="bar">
                                      <div className="absolute inset-0" data-node-id="3087:37832" data-name="track">
                                        <div className="absolute h-[18px] top-[2px] left-[30%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:37833" data-name="tick-run" />
                                      </div>
                                      <div className="pl-rv-bar absolute bg-gradient-to-r from-[#00d492] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(0,212,146,0.5),0px_0px_4px_0px_rgba(0,212,146,0.9)] to-[#59e8b8] top-[2px] w-[27%]" style={{ "--i": 6 }} data-node-id="3087:37857" data-name="fill" />
                                    </div>
                                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] text-right w-[40px]" style={{ "--i": 6 }} data-count="27" data-node-id="3087:37858">
                                      27
                                    </p>
                                  </div>
                                </div>
                                <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-center leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right" data-node-id="3087:37859" data-name="answers">
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37860">
                                    40%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37861">
                                    15%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37862">
                                    39%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37863">
                                    13%
                                  </p>
                                </div>
                              </div>
                              <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:37864" data-name="Men 55+ row">
                                <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-w-0 relative" data-node-id="3087:37865" data-name="group and score">
                                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[198px]" data-node-id="3087:37866" data-name="group-cell">
                                    <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="11" />
                                    <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start relative shrink-0" data-node-id="3087:37868" data-name="text">
                                      <p className="flex-[1_0_0] leading-[18px] min-h-px relative text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:37869">
                                        Men 55+
                                      </p>
                                      <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37870">
                                        All interests
                                      </p>
                                    </div>
                                  </div>
                                  <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-w-0 relative" data-node-id="3087:37871" data-name="score-cell">
                                    <div className="h-[22px] relative flex-[1_0_0] min-w-0" data-node-id="3087:37872" data-name="bar">
                                      <div className="absolute inset-0" data-node-id="3087:37873" data-name="track">
                                        <div className="absolute h-[18px] top-[2px] left-[21%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:37874" data-name="tick-run" />
                                      </div>
                                      <div className="pl-rv-bar absolute bg-gradient-to-r from-[#ff9954] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(255,178,122,0.5),0px_0px_4px_0px_rgba(255,178,122,0.9)] to-[#ffb27a] top-[2px] w-[18%]" style={{ "--i": 8 }} data-node-id="3087:37901" data-name="fill" />
                                    </div>
                                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] text-right w-[40px]" style={{ "--i": 8 }} data-count="18" data-node-id="3087:37902">
                                      18
                                    </p>
                                  </div>
                                </div>
                                <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-center leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right" data-node-id="3087:37903" data-name="answers">
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37904">
                                    32%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37905">
                                    12%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37906">
                                    24%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37907">
                                    5%
                                  </p>
                                </div>
                              </div>
                              <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:37908" data-name="Women 55+ row">
                                <div className="content-stretch flex flex-[1_0_0] gap-[16px] items-center min-w-0 relative" data-node-id="3087:37909" data-name="group and score">
                                  <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-[198px]" data-node-id="3087:37910" data-name="group-cell">
                                    <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" />
                                    <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start relative shrink-0" data-node-id="3087:37912" data-name="text">
                                      <p className="flex-[1_0_0] leading-[18px] min-h-px relative text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:37913">
                                        Women 55+
                                      </p>
                                      <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] whitespace-nowrap" data-node-id="3087:37914">
                                        All interests
                                      </p>
                                    </div>
                                  </div>
                                  <div className="content-stretch flex flex-[1_0_0] gap-[12px] items-center min-w-0 relative" data-node-id="3087:37915" data-name="score-cell">
                                    <div className="h-[22px] relative flex-[1_0_0] min-w-0" data-node-id="3087:37916" data-name="bar">
                                      <div className="absolute inset-0" data-node-id="3087:37917" data-name="track">
                                        <div className="absolute h-[18px] top-[2px] left-[18%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:37918" data-name="tick-run" />
                                      </div>
                                      <div className="pl-rv-bar absolute bg-gradient-to-r from-[#ff9954] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(255,178,122,0.5),0px_0px_4px_0px_rgba(255,178,122,0.9)] to-[#ffb27a] top-[2px] w-[16%]" style={{ "--i": 10 }} data-node-id="3087:37946" data-name="fill" />
                                    </div>
                                    <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] text-right w-[40px]" style={{ "--i": 10 }} data-count="16" data-node-id="3087:37947">
                                      16
                                    </p>
                                  </div>
                                </div>
                                <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-center leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right" data-node-id="3087:37948" data-name="answers">
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37949">
                                    30%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37950">
                                    9%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37951">
                                    22%
                                  </p>
                                  <p className="relative shrink-0 w-[60px]" data-node-id="3087:37952">
                                    3%
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38069">
                            Each bar is a group’s score out of 100, the average of its yes answers. Green scores above everyone, orange below.
                          </p>
                        </div>
                      </div>
                      <div className="content-stretch flex flex-col gap-[32px] items-start pt-[24px] relative shrink-0 w-full" data-node-id="3087:38070" data-name="Findings">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38071" data-name="Findings">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[8px] items-start relative shrink-0 w-full" data-node-id="3087:38072" data-name="Findings">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38073">
                              What we found
                            </p>
                            <div className="content-stretch flex flex-col font-['Geist'] font-normal gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:38074" data-name="List">
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:38075" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:38076">
                                  01
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38077">
                                  <span className="leading-[20px] text-[14px]">Men 25–34 score 29.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` The highest of the 12 groups, with 43% trusting it.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:38078" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:38079">
                                  02
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38080">
                                  <span className="leading-[20px] text-[14px]">Women 55+ score 16.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` The lowest, with only 3% willing to sign up.`}</span>
                                </p>
                              </div>
                              <div className="content-stretch flex gap-[10px] items-start relative shrink-0 w-full" data-node-id="3087:38081" data-name="Wrap">
                                <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/faint,rgba(255,255,255,0.4))] w-[20px]" data-node-id="3087:38082">
                                  03
                                </p>
                                <p className="flex-[1_0_0] leading-[0] min-w-px relative text-[0px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38083">
                                  <span className="leading-[20px] text-[14px]">Every group stays under 30.</span>
                                  <span className="leading-[20px] text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]">{` Even the best group leaves most people unconvinced.`}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:38101" data-name="What people said">
                    <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start pb-[32px] relative shrink-0 w-full" data-node-id="3087:38102" data-name="Section title">
                      <div className="content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:38103" data-name="Inner">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:38104">
                          05
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:38105">
                          What people said
                        </p>
                      </div>
                      <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38106">
                        Of 168 reactions 137 were bad, 12 mixed and 19 good. Most found the mark too vague to trust.
                      </p>
                    </div>
                    <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:38107" data-name="Quotes">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:38108" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38109">
                          In their words
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:38110">
                          One answer from each of three groups on the question that mattered most.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38111" data-name="List">
                        <div className="border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid border-t content-stretch flex gap-[12px] items-center pb-[8px] pt-[8px] relative shrink-0 w-full" data-node-id="3087:38112" data-name="Women 55+ card">
                          <div className="overflow-clip relative rounded-[16px] shrink-0 size-[32px]" data-node-id="3087:38113" data-name="Person/Face">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace3} />
                            <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38113;1019:6502" data-name="Vector">
                              <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38113;1019:6503" data-name="Group">
                                <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38113;1019:6504" data-name="Group">
                                  <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38113;1019:6505" data-name="Group">
                                    <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38113;1019:6506" data-name="Group">
                                      <div className="absolute inset-[40.64%_15.98%_12.62%_14.99%]" data-node-id="I3087:38113;1019:6507" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup46} />
                                      </div>
                                      <div className="absolute inset-[12.88%_21.51%_54.7%_27.27%]" data-node-id="I3087:38113;1019:6510" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup47} />
                                      </div>
                                      <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38113;1019:6513" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup48} />
                                      </div>
                                      <div className="absolute inset-[33.95%_29.08%_61.75%_51.97%]" data-node-id="I3087:38113;1019:6515" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup49} />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" data-node-id="3087:38114" data-name="Women 55+ ctn">
                            <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" data-node-id="3087:38115" data-name="Row">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38116">
                                Women 55+
                              </p>
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" data-node-id="3087:38117" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38117;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38117;2575:16738">
                                    Bad
                                  </p>
                                </div>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38118">
                                on would they sign up
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38119">
                              Especially one with just a random symbol.
                            </p>
                          </div>
                        </div>
                        <div className="border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid border-t content-stretch flex gap-[12px] items-center pb-[8px] pt-[8px] relative shrink-0 w-full" data-node-id="3087:38120" data-name="Women 18–24 card">
                          <div className="overflow-clip relative rounded-[16px] shrink-0 size-[32px]" data-node-id="3087:38121" data-name="Person/Face">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace3} />
                            <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38121;1019:6624" data-name="Vector">
                              <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38121;1019:6625" data-name="Group">
                                <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38121;1019:6626" data-name="Group">
                                  <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38121;1019:6627" data-name="Group">
                                    <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38121;1019:6628" data-name="Group">
                                      <div className="absolute inset-[39.65%_16.03%_11.99%_15.99%]" data-node-id="I3087:38121;1019:6629" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup50} />
                                      </div>
                                      <div className="absolute inset-[15.49%_29.04%_54.89%_32.97%]" data-node-id="I3087:38121;1019:6632" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup51} />
                                      </div>
                                      <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38121;1019:6635" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup48} />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" data-node-id="3087:38122" data-name="Women 18–24 ctn">
                            <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" data-node-id="3087:38123" data-name="Row">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38124">
                                Women 18–24
                              </p>
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" data-node-id="3087:38125" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38125;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38125;2575:16738">
                                    Bad
                                  </p>
                                </div>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38126">
                                on would they sign up
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38127">
                              I aren’t handing my info over to a random crypto platform off a mystery logo fr.
                            </p>
                          </div>
                        </div>
                        <div className="border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid border-t content-stretch flex gap-[12px] items-center pb-[8px] pt-[8px] relative shrink-0 w-full" data-node-id="3087:38128" data-name="Women 25–34 card">
                          <div className="overflow-clip relative rounded-[16px] shrink-0 size-[32px]" data-node-id="3087:38129" data-name="Person/Face">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgPersonFace4} />
                            <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38129;1019:6672" data-name="Vector">
                              <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:38129;1019:6673" data-name="Group">
                                <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:38129;1019:6674" data-name="Group">
                                  <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:38129;1019:6675" data-name="Group">
                                    <div className="absolute contents inset-[5.42%_7.59%_12.84%_15.63%]" data-node-id="I3087:38129;1019:6676" data-name="Group">
                                      <div className="absolute inset-[37.31%_7.59%_12.83%_15.63%]" data-node-id="I3087:38129;1019:6677" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup52} />
                                      </div>
                                      <div className="absolute inset-[5.42%_28.12%_55.17%_23.94%]" data-node-id="I3087:38129;1019:6680" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup53} />
                                      </div>
                                      <div className="absolute inset-[27.83%_33.46%_60.23%_56.56%]" data-node-id="I3087:38129;1019:6683" data-name="Group">
                                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup54} />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative" data-node-id="3087:38130" data-name="Women 25–34 ctn">
                            <div className="content-stretch flex gap-[8px] items-center relative shrink-0 w-full" data-node-id="3087:38131" data-name="Row">
                              <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38132">
                                Women 25–34
                              </p>
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" data-node-id="3087:38133" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38133;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38133;2575:16738">
                                    Bad
                                  </p>
                                </div>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38134">
                                on would they sign up
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38135">
                              Hard pass because signing up for crypto off a vibe check logo alone sounds like an immediate scam.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="[word-break:break-word] content-stretch flex flex-col gap-[16px] items-start pt-[48px] relative shrink-0 w-full" data-node-id="3087:38136" data-name="Words">
                      <div className="content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:38137" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38138">
                          Words they kept using
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:38139">
                          The words that came up most across all 168 reactions and who used them most.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col font-['Geist'] font-normal items-start relative shrink-0 w-full" data-node-id="3087:38140" data-name="Table">
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-start leading-[16px] pb-[12px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38141" data-name="Row">
                          <p className="relative shrink-0 w-[200px]" data-node-id="3087:38142">
                            Word
                          </p>
                          <p className="relative shrink-0 text-right w-[64px]" data-node-id="3087:38143">
                            Reactions
                          </p>
                          <p className="flex-[1_0_0] min-w-px relative" data-node-id="3087:38144">
                            Used most by
                          </p>
                        </div>
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center leading-[18px] pt-[12px] pb-[12px] relative shrink-0 text-[14px] w-full" data-node-id="3087:38145" data-name="Row">
                          <p className="relative shrink-0 text-[color:var(--text\/primary,white)] w-[200px]" data-node-id="3087:38146">
                            Boring
                          </p>
                          <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[64px]" data-node-id="3087:38147">
                            27
                          </p>
                          <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38148">
                            Women 18–24 in 29% of their reactions
                          </p>
                        </div>
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center leading-[18px] pt-[12px] pb-[12px] relative shrink-0 text-[14px] w-full" data-node-id="3087:38149" data-name="Row">
                          <p className="relative shrink-0 text-[color:var(--text\/primary,white)] w-[200px]" data-node-id="3087:38150">
                            Basic
                          </p>
                          <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[64px]" data-node-id="3087:38151">
                            26
                          </p>
                          <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38152">
                            Women 25–34 in 35% of their reactions
                          </p>
                        </div>
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center leading-[18px] pt-[12px] pb-[12px] relative shrink-0 text-[14px] w-full" data-node-id="3087:38153" data-name="Row">
                          <p className="relative shrink-0 text-[color:var(--text\/primary,white)] w-[200px]" data-node-id="3087:38154">
                            Supposed
                          </p>
                          <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[64px]" data-node-id="3087:38155">
                            23
                          </p>
                          <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38156">
                            Men 55+ and Men 35–44 in 33%
                          </p>
                        </div>
                        <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center leading-[18px] pt-[12px] pb-[12px] relative shrink-0 text-[14px] w-full" data-node-id="3087:38157" data-name="Row">
                          <p className="relative shrink-0 text-[color:var(--text\/primary,white)] w-[200px]" data-node-id="3087:38158">
                            App
                          </p>
                          <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[64px]" data-node-id="3087:38159">
                            18
                          </p>
                          <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38160">
                            Men 55+ and Men 35–44 in 17%
                          </p>
                        </div>
                        <div className="content-stretch flex gap-[24px] items-center leading-[18px] py-[12px] relative shrink-0 text-[14px] w-full" data-node-id="3087:38161" data-name="Row">
                          <p className="relative shrink-0 text-[color:var(--text\/primary,white)] w-[200px]" data-node-id="3087:38162">
                            Random
                          </p>
                          <p className="relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[64px]" data-node-id="3087:38163">
                            17
                          </p>
                          <p className="flex-[1_0_0] min-w-px relative text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38164">
                            Men 18–24 in 24% of their reactions
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:38165" data-name="What to do next">
                    <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start pb-[32px] relative shrink-0 w-full" data-node-id="3087:38166" data-name="Section title">
                      <div className="content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:38167" data-name="Inner">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:38168">
                          06
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:38169">
                          What to do next
                        </p>
                      </div>
                      <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38170">
                        Three changes to test, ranked by how much each should lift trust and intent.
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[12px] items-start relative shrink-0 w-full" data-node-id="3087:38171" data-name="Action">
                      <div className="pl-hov-lift border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] items-center min-w-px overflow-clip p-[20px] relative rounded-[12px] self-stretch" data-node-id="3087:38172" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg viewBox='0 0 243.33 162' xmlns='http://www.w3.org/2000/svg' preserveAspectRatio='none'><rect x='0' y='0' height='100%' width='100%' fill='url(%23grad)' opacity='1'/><defs><radialGradient id='grad' gradientUnits='userSpaceOnUse' cx='0' cy='0' r='10' gradientTransform='matrix(-6.2411 -49.149 31.636 -34.645 127.39 385.78)'><stop stop-color='rgba(212,242,92,0)' offset='0.56548'/><stop stop-color='rgba(212,242,92,0.12)' offset='1'/></radialGradient></defs></svg>\"), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 0%, rgba(255, 255, 255, 0.03) 100%)" }} data-name="Card">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px relative" data-node-id="3087:38173" data-name="Action">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(212,242,92,0.22)] gap-[6px] items-center px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(212,242,92,0.12)]" data-node-id="3087:38174" data-name="Card">
                            <div className="relative shrink-0 size-[12px]" data-node-id="3087:38175" data-name="Linear / Electronic, Devices / Lightbulb Minimalistic">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearElectronicDevicesLightbulbMinimalistic} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/lime,#d4f25c)] whitespace-nowrap" data-node-id="3087:38176">
                              Do this first
                            </p>
                          </div>
                          <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:38177" data-name="Action text">
                            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:38178" data-name="Heading">
                              <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38179">
                                Add the brand name.
                              </p>
                              <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38180">
                                42% couldn’t judge trust
                              </p>
                            </div>
                            <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="3087:38181" data-name="Action">
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] h-[26px] items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:38182" data-name="Card">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38183">
                                  Test this change
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="pl-hov-lift bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] items-center min-w-px overflow-clip p-[20px] relative rounded-[12px] self-stretch" data-node-id="3087:38184" data-name="Card">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px relative" data-node-id="3087:38185" data-name="Action">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:38186" data-name="Card">
                            <div className="relative shrink-0 size-[12px]" data-node-id="3087:38187" data-name="Linear / Electronic, Devices / Lightbulb Minimalistic">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearElectronicDevicesLightbulbMinimalistic1} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:38188">
                              Next up
                            </p>
                          </div>
                          <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:38189" data-name="Action text">
                            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:38190" data-name="Heading">
                              <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38191">
                                Add a line on what it does.
                              </p>
                              <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38192">
                                86% wouldn’t click an ad
                              </p>
                            </div>
                            <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="3087:38193" data-name="Ask ctn">
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] h-[26px] items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:38194" data-name="Card">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38195">
                                  Ask the audience why
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="pl-hov-lift bg-[var(--base\/foreground,rgba(255,255,255,0.03))] border border-[var(--border\/default,rgba(255,255,255,0.06))] border-solid content-stretch flex flex-[1_0_0] items-center min-w-px overflow-clip p-[20px] relative rounded-[12px] self-stretch" data-node-id="3087:38196" data-name="Card">
                        <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px relative" data-node-id="3087:38197" data-name="Action">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] gap-[6px] items-center px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:38198" data-name="Card">
                            <div className="relative shrink-0 size-[12px]" data-node-id="3087:38199" data-name="Linear / Electronic, Devices / Lightbulb Minimalistic">
                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearElectronicDevicesLightbulbMinimalistic1} />
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:38200">
                              Then
                            </p>
                          </div>
                          <div className="content-stretch flex flex-col gap-[16px] items-start relative shrink-0 w-full" data-node-id="3087:38201" data-name="Show ctn">
                            <div className="[word-break:break-word] content-stretch flex flex-col font-['Geist'] font-normal gap-[4px] items-start overflow-clip relative shrink-0 w-full" data-node-id="3087:38202" data-name="Heading">
                              <p className="leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38203">
                                Show the mark in context.
                              </p>
                              <p className="leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38204">
                                Only 9% would sign up today
                              </p>
                            </div>
                            <div className="content-stretch flex items-start overflow-clip relative shrink-0" data-node-id="3087:38205" data-name="Run ctn">
                              <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch flex from-[rgba(255,255,255,0.09)] h-[26px] items-center justify-center overflow-clip px-[8px] py-[2px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" data-node-id="3087:38206" data-name="Card">
                                <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38207">
                                  Run a new study
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col items-start pt-[48px] relative shrink-0 w-full" data-node-id="3087:38208" data-name="Plan">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start pb-[16px] relative shrink-0 w-full" data-node-id="3087:38209" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38210">
                          The plan in detail
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:38211">
                          What to change and how far each number has to move.
                        </p>
                      </div>
                      <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-solid border-t content-stretch flex flex-col gap-[12px] items-start pb-[20px] pt-[19px] relative shrink-0 w-full" data-node-id="3087:38212" data-name="Wrap">
                        <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" data-node-id="3087:38213" data-name="Finding">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] shrink-0 size-[20px] to-[rgba(255,255,255,0.04)]" data-node-id="3087:38214" data-name="Marker/Number">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-medium leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)] text-center" data-node-id="I3087:38214;818:4974">
                              1
                            </p>
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38215">
                            Add the brand name
                          </p>
                        </div>
                        <div className="content-stretch flex gap-[32px] items-baseline pl-[32px] relative shrink-0 w-full" data-node-id="3087:38216" data-name="change-and-goal">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-[240px]" data-node-id="3087:38217" data-name="change-ctn">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38218">
                              What to change
                            </p>
                            <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38219">
                              Set the brand name under the glyph in the same cream on burgundy.
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="3087:38220" data-name="goal-chart">
                            <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-node-id="3087:38221" data-name="now-vs-goal">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-baseline relative shrink-0 w-full" data-node-id="3087:38222" data-name="label-row">
                                <p className="flex-[1_0_0] leading-[18px] min-w-px relative text-[14px] text-white" data-node-id="3087:38223">
                                  Feels trustworthy
                                </p>
                                <p className="leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:38224">
                                  goal 50%
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="3087:38225">
                                  36%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:38226" data-name="bar">
                                <div className="absolute h-[18px] top-[2px] left-[37.333%] right-[50.222%] pl-rv-bar" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #ff9954 0 2px, transparent 2px 6px)' }} data-node-id="3087:38228" data-name="tick-gap-run" />
                                <div className="absolute h-[18px] top-[2px] left-[52%] right-[0.889%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:38238" data-name="tick-run" />
                                <div className="pl-rv-mark absolute bg-white h-[22px] left-[50.222%] rounded-[1px] top-0 w-[2px]" data-node-id="3087:38274" data-name="goal-line" />
                                <div className="pl-rv-bar absolute bg-gradient-to-r from-[#ff9954] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(255,178,122,0.5),0px_0px_4px_0px_rgba(255,178,122,0.9)] to-[#ffb27a] top-[2px] w-[36%]" data-node-id="3087:38275" data-name="fill" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-solid border-t content-stretch flex flex-col gap-[12px] items-start pb-[20px] pt-[19px] relative shrink-0 w-full" data-node-id="3087:38276" data-name="Wrap">
                        <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" data-node-id="3087:38277" data-name="Finding">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] shrink-0 size-[20px] to-[rgba(255,255,255,0.04)]" data-node-id="3087:38278" data-name="Marker/Number">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-medium leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)] text-center" data-node-id="I3087:38278;818:4974">
                              2
                            </p>
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38279">
                            Add a line on what it does
                          </p>
                        </div>
                        <div className="content-stretch flex gap-[32px] items-baseline pl-[32px] relative shrink-0 w-full" data-node-id="3087:38280" data-name="change-and-goal">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-[240px]" data-node-id="3087:38281" data-name="change-ctn">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38282">
                              What to change
                            </p>
                            <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38283">
                              Add one short line that says what the platform does and who it’s for.
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col gap-[16px] items-start min-w-px relative" data-node-id="3087:38284" data-name="goal-chart">
                            <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-node-id="3087:38285" data-name="now-vs-goal">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-baseline relative shrink-0 w-full" data-node-id="3087:38286" data-name="label-row">
                                <p className="flex-[1_0_0] leading-[18px] min-w-px relative text-[14px] text-white" data-node-id="3087:38287">
                                  Would click
                                </p>
                                <p className="leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:38288">
                                  goal 25%
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="3087:38289">
                                  14%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:38290" data-name="bar">
                                <div className="absolute h-[18px] top-[2px] left-[15.556%] right-[76%] pl-rv-bar" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #ff9954 0 2px, transparent 2px 6px)' }} data-node-id="3087:38292" data-name="tick-gap-run" />
                                <div className="absolute h-[18px] top-[2px] left-[26.222%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:38299" data-name="tick-run" />
                                <div className="pl-rv-mark absolute bg-white h-[22px] left-[24.889%] rounded-[1px] top-0 w-[2px]" data-node-id="3087:38355" data-name="goal-line" />
                                <div className="pl-rv-bar absolute bg-gradient-to-r from-[#ff9954] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(255,178,122,0.5),0px_0px_4px_0px_rgba(255,178,122,0.9)] to-[#ffb27a] top-[2px] w-[14.222%]" data-node-id="3087:38356" data-name="fill" />
                              </div>
                            </div>
                            <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-node-id="3087:38357" data-name="now-vs-goal">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-baseline relative shrink-0 w-full" data-node-id="3087:38358" data-name="label-row">
                                <p className="flex-[1_0_0] leading-[18px] min-w-px relative text-[14px] text-white" data-node-id="3087:38359">
                                  Would sign up
                                </p>
                                <p className="leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:38360">
                                  goal 15%
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="3087:38361">
                                  9%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:38362" data-name="bar">
                                <div className="absolute h-[18px] top-[2px] left-[10.222%] right-[85.333%] pl-rv-bar" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #ff9954 0 2px, transparent 2px 6px)' }} data-node-id="3087:38364" data-name="tick-gap-run" />
                                <div className="absolute h-[18px] top-[2px] left-[16.889%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:38368" data-name="tick-run" />
                                <div className="pl-rv-mark absolute bg-white h-[22px] left-[15.111%] rounded-[1px] top-0 w-[2px]" data-node-id="3087:38431" data-name="goal-line" />
                                <div className="pl-rv-bar absolute bg-gradient-to-r from-[#ff9954] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(255,178,122,0.5),0px_0px_4px_0px_rgba(255,178,122,0.9)] to-[#ffb27a] top-[2px] w-[8.889%]" data-node-id="3087:38432" data-name="fill" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-solid border-t content-stretch flex flex-col gap-[12px] items-start pb-[20px] pt-[19px] relative shrink-0 w-full" data-node-id="3087:38433" data-name="Wrap">
                        <div className="content-stretch flex gap-[12px] items-center relative shrink-0 w-full" data-node-id="3087:38434" data-name="Finding">
                          <div className="bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] items-center justify-center relative rounded-[10px] shrink-0 size-[20px] to-[rgba(255,255,255,0.04)]" data-node-id="3087:38435" data-name="Marker/Number">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-medium leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)] text-center" data-node-id="I3087:38435;818:4974">
                              3
                            </p>
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38436">
                            Show the mark in context
                          </p>
                        </div>
                        <div className="content-stretch flex gap-[32px] items-baseline pl-[32px] relative shrink-0 w-full" data-node-id="3087:38437" data-name="change-and-goal">
                          <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-[240px]" data-node-id="3087:38438" data-name="change-ctn">
                            <p className="font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38439">
                              What to change
                            </p>
                            <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38440">
                              Test the mark inside an ad or app screen next to the product.
                            </p>
                          </div>
                          <div className="content-stretch flex flex-[1_0_0] flex-col items-start min-w-px relative" data-node-id="3087:38441" data-name="goal-chart">
                            <div className="content-stretch flex flex-col gap-[6px] items-start relative shrink-0 w-full" data-node-id="3087:38442" data-name="now-vs-goal">
                              <div className="[word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[8px] items-baseline relative shrink-0 w-full" data-node-id="3087:38443" data-name="label-row">
                                <p className="flex-[1_0_0] leading-[18px] min-w-px relative text-[14px] text-white" data-node-id="3087:38444">
                                  Fits a crypto or finance brand
                                </p>
                                <p className="leading-[18px] relative shrink-0 text-[#9e9e9e] text-[14px] whitespace-nowrap" data-node-id="3087:38445">
                                  goal 50%
                                </p>
                                <p className="leading-[16px] relative shrink-0 text-[12px] text-white whitespace-nowrap" data-node-id="3087:38446">
                                  30%
                                </p>
                              </div>
                              <div className="h-[22px] relative shrink-0 w-full" data-node-id="3087:38447" data-name="bar">
                                <div className="absolute h-[18px] top-[2px] left-[31.556%] right-[50.667%] pl-rv-bar" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #ff9954 0 2px, transparent 2px 6px)' }} data-node-id="3087:38449" data-name="tick-gap-run" />
                                <div className="absolute h-[18px] top-[2px] left-[51.556%] right-[0%] pl-rv-fade" style={{ backgroundImage: 'repeating-linear-gradient(90deg, #3a3a3a 0 2px, transparent 2px 6px)' }} data-node-id="3087:38463" data-name="tick-run" />
                                <div className="pl-rv-mark absolute bg-white h-[22px] left-[50.222%] rounded-[1px] top-0 w-[2px]" data-node-id="3087:38500" data-name="goal-line" />
                                <div className="pl-rv-bar absolute bg-gradient-to-r from-[#ff9954] h-[18px] left-0 rounded-[4px] shadow-[0px_0px_12px_0px_rgba(255,178,122,0.5),0px_0px_4px_0px_rgba(255,178,122,0.9)] to-[#ffb27a] top-[2px] w-[30.222%]" data-node-id="3087:38501" data-name="fill" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38502">
                        Lit ticks are the gap each change has to close. The white line is the goal.
                      </p>
                    </div>
                    <div className="content-stretch flex flex-col gap-[16px] items-start pt-[48px] relative shrink-0 w-full" data-node-id="3087:38503" data-name="Next tests">
                      <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:38504" data-name="Heading">
                        <p className="font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38505">
                          What to test next
                        </p>
                        <p className="font-['Geist'] font-normal leading-[20px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[560px]" data-node-id="3087:38506">
                          Follow-ups to run next and who to run them with.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38507" data-name="Test ctn">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38508" data-name="List">
                          <div className="pl-hov-row [word-break:break-word] border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex font-['Geist'] font-normal gap-[24px] items-center leading-[16px] pb-[11px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38509" data-name="Row">
                            <p className="flex-[1_0_0] min-w-px relative" data-node-id="3087:38510">
                              Test and why
                            </p>
                            <p className="relative shrink-0 w-[140px]" data-node-id="3087:38511">
                              When
                            </p>
                            <p className="relative shrink-0 text-right w-[160px]" data-node-id="3087:38512">
                              Who
                            </p>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38513" data-name="Row">
                            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start min-w-px relative" data-node-id="3087:38514" data-name="test-cell">
                              <p className="leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38515">
                                Brand name version
                              </p>
                              <p className="flex-[1_0_0] leading-[16px] min-h-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-[159px]" data-node-id="3087:38516">
                                Check trust lifts with a name
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[140px]" data-node-id="3087:38517">
                              This week
                            </p>
                            <div className="content-stretch flex gap-[8px] items-center justify-end relative shrink-0 w-[160px]" data-node-id="3087:38518" data-name="who">
                              <div className="content-stretch flex items-center relative shrink-0" data-node-id="3087:38519" data-name="face-pile">
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid mr-[-6px] overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38520" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38520;1019:6608" data-name="Vector">
                                    <div className="absolute contents inset-[5.42%_15.37%_10.36%_13.07%]" data-node-id="I3087:38520;1019:6609" data-name="Group">
                                      <div className="absolute contents inset-[5.42%_15.37%_10.36%_13.07%]" data-node-id="I3087:38520;1019:6610" data-name="Group">
                                        <div className="absolute contents inset-[5.42%_15.37%_10.36%_13.07%]" data-node-id="I3087:38520;1019:6611" data-name="Group">
                                          <div className="absolute contents inset-[5.42%_15.37%_10.36%_13.07%]" data-node-id="I3087:38520;1019:6612" data-name="Group">
                                            <div className="absolute inset-[39.47%_15.37%_10.36%_13.07%]" data-node-id="I3087:38520;1019:6613" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup55} />
                                            </div>
                                            <div className="absolute inset-[5.42%_28.12%_55.17%_23.93%]" data-node-id="I3087:38520;1019:6616" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup56} />
                                            </div>
                                            <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38520;1019:6619" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup57} />
                                            </div>
                                            <div className="absolute inset-[33.78%_31.93%_54.12%_43.53%]" data-node-id="I3087:38520;1019:6621" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup58} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid mr-[-6px] overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38521" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace1} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38521;1019:6624" data-name="Vector">
                                    <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38521;1019:6625" data-name="Group">
                                      <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38521;1019:6626" data-name="Group">
                                        <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38521;1019:6627" data-name="Group">
                                          <div className="absolute contents inset-[15.49%_16.03%_11.99%_15.99%]" data-node-id="I3087:38521;1019:6628" data-name="Group">
                                            <div className="absolute inset-[39.65%_16.03%_11.99%_15.99%]" data-node-id="I3087:38521;1019:6629" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup59} />
                                            </div>
                                            <div className="absolute inset-[15.49%_29.04%_54.89%_32.97%]" data-node-id="I3087:38521;1019:6632" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup60} />
                                            </div>
                                            <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38521;1019:6635" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup57} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38522" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace2} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38522;1019:6639" data-name="Vector">
                                    <div className="absolute contents inset-[15.36%_15.28%_10.58%_15%]" data-node-id="I3087:38522;1019:6640" data-name="Group">
                                      <div className="absolute contents inset-[15.36%_15.28%_10.58%_15%]" data-node-id="I3087:38522;1019:6641" data-name="Group">
                                        <div className="absolute contents inset-[15.36%_15.28%_10.58%_15%]" data-node-id="I3087:38522;1019:6642" data-name="Group">
                                          <div className="absolute contents inset-[15.36%_15.28%_10.58%_15%]" data-node-id="I3087:38522;1019:6643" data-name="Group">
                                            <div className="absolute inset-[39.63%_15.28%_10.58%_15%]" data-node-id="I3087:38522;1019:6644" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup61} />
                                            </div>
                                            <div className="absolute inset-[15.36%_29.56%_55.34%_30.97%]" data-node-id="I3087:38522;1019:6647" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup62} />
                                            </div>
                                            <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38522;1019:6650" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup57} />
                                            </div>
                                            <div className="absolute inset-[35.51%_30.71%_60.6%_53.74%]" data-node-id="I3087:38522;1019:6652" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup63} />
                                            </div>
                                            <div className="absolute inset-[28.01%_27.55%_64.15%_35.75%]" data-node-id="I3087:38522;1019:6655" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup64} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:38523">
                                12 groups
                              </p>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38524" data-name="Row">
                            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start min-w-px relative" data-node-id="3087:38525" data-name="test-cell">
                              <p className="leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38526">
                                Tagline version
                              </p>
                              <p className="flex-[1_0_0] leading-[16px] min-h-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-[153px]" data-node-id="3087:38527">
                                See if a clear line lifts clicks
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[140px]" data-node-id="3087:38528">
                              This week
                            </p>
                            <div className="content-stretch flex gap-[8px] items-center justify-end relative shrink-0 w-[160px]" data-node-id="3087:38529" data-name="who">
                              <div className="content-stretch flex items-center relative shrink-0" data-node-id="3087:38530" data-name="face-pile">
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid mr-[-6px] overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38531" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace3} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38531;1019:6657" data-name="Vector">
                                    <div className="absolute contents inset-[10.9%_15.25%_11.43%_15.27%]" data-node-id="I3087:38531;1019:6658" data-name="Group">
                                      <div className="absolute contents inset-[10.9%_15.25%_11.43%_15.27%]" data-node-id="I3087:38531;1019:6659" data-name="Group">
                                        <div className="absolute contents inset-[10.9%_15.25%_11.43%_15.27%]" data-node-id="I3087:38531;1019:6660" data-name="Group">
                                          <div className="absolute contents inset-[10.9%_15.25%_11.43%_15.27%]" data-node-id="I3087:38531;1019:6661" data-name="Group">
                                            <div className="absolute inset-[39.13%_15.25%_11.43%_15.27%]" data-node-id="I3087:38531;1019:6662" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup65} />
                                            </div>
                                            <div className="absolute inset-[10.9%_30.09%_55.43%_36.31%]" data-node-id="I3087:38531;1019:6665" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup66} />
                                            </div>
                                            <div className="absolute inset-[25.61%_33.75%_58.83%_51.08%]" data-node-id="I3087:38531;1019:6668" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup67} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid mr-[-6px] overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38532" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace4} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38532;1019:6672" data-name="Vector">
                                    <div className="absolute contents inset-[5.42%_7.59%_12.83%_15.63%]" data-node-id="I3087:38532;1019:6673" data-name="Group">
                                      <div className="absolute contents inset-[5.42%_7.59%_12.83%_15.63%]" data-node-id="I3087:38532;1019:6674" data-name="Group">
                                        <div className="absolute contents inset-[5.42%_7.59%_12.83%_15.63%]" data-node-id="I3087:38532;1019:6675" data-name="Group">
                                          <div className="absolute contents inset-[5.42%_7.59%_12.83%_15.63%]" data-node-id="I3087:38532;1019:6676" data-name="Group">
                                            <div className="absolute inset-[37.31%_7.59%_12.83%_15.63%]" data-node-id="I3087:38532;1019:6677" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup68} />
                                            </div>
                                            <div className="absolute inset-[5.42%_28.12%_55.17%_23.94%]" data-node-id="I3087:38532;1019:6680" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup69} />
                                            </div>
                                            <div className="absolute inset-[27.83%_33.46%_60.23%_56.56%]" data-node-id="I3087:38532;1019:6683" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup70} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38533" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace1} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38533;1019:6502" data-name="Vector">
                                    <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38533;1019:6503" data-name="Group">
                                      <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38533;1019:6504" data-name="Group">
                                        <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38533;1019:6505" data-name="Group">
                                          <div className="absolute contents inset-[12.88%_15.98%_12.62%_14.99%]" data-node-id="I3087:38533;1019:6506" data-name="Group">
                                            <div className="absolute inset-[40.64%_15.98%_12.62%_14.99%]" data-node-id="I3087:38533;1019:6507" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup71} />
                                            </div>
                                            <div className="absolute inset-[12.88%_21.51%_54.7%_27.27%]" data-node-id="I3087:38533;1019:6510" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup72} />
                                            </div>
                                            <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38533;1019:6513" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup57} />
                                            </div>
                                            <div className="absolute inset-[33.95%_29.08%_61.75%_51.97%]" data-node-id="I3087:38533;1019:6515" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup73} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:38534">
                                12 groups
                              </p>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38535" data-name="Row">
                            <div className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col font-['Geist'] font-normal gap-[2px] h-[36px] items-start min-w-px relative" data-node-id="3087:38536" data-name="test-cell">
                              <p className="leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/primary,white)] whitespace-nowrap" data-node-id="3087:38537">
                                Group discussion
                              </p>
                              <p className="flex-[1_0_0] leading-[16px] min-h-px relative text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-[142px]" data-node-id="3087:38538">
                                Let the groups talk it over
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[140px]" data-node-id="3087:38539">
                              After the rerun
                            </p>
                            <div className="content-stretch flex gap-[8px] items-center justify-end relative shrink-0 w-[160px]" data-node-id="3087:38540" data-name="who">
                              <div className="content-stretch flex items-center relative shrink-0" data-node-id="3087:38541" data-name="face-pile">
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid mr-[-6px] overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38542" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace5} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38542;1019:6563" data-name="Vector">
                                    <div className="absolute contents inset-[9%_16.1%_10.58%_16.15%]" data-node-id="I3087:38542;1019:6564" data-name="Group">
                                      <div className="absolute contents inset-[9%_16.1%_10.58%_16.15%]" data-node-id="I3087:38542;1019:6565" data-name="Group">
                                        <div className="absolute contents inset-[9%_16.1%_10.58%_16.15%]" data-node-id="I3087:38542;1019:6566" data-name="Group">
                                          <div className="absolute contents inset-[9%_16.1%_10.58%_16.15%]" data-node-id="I3087:38542;1019:6567" data-name="Group">
                                            <div className="absolute inset-[38.94%_16.1%_10.58%_16.15%]" data-node-id="I3087:38542;1019:6568" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup74} />
                                            </div>
                                            <div className="absolute inset-[9%_18.78%_52.7%_23.04%]" data-node-id="I3087:38542;1019:6571" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup75} />
                                            </div>
                                            <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38542;1019:6574" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup57} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid mr-[-6px] overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38543" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace4} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38543;1019:6547" data-name="Vector">
                                    <div className="absolute contents inset-[12.5%_16.48%_12.26%_14.58%]" data-node-id="I3087:38543;1019:6548" data-name="Group">
                                      <div className="absolute contents inset-[12.5%_16.48%_12.26%_14.58%]" data-node-id="I3087:38543;1019:6549" data-name="Group">
                                        <div className="absolute contents inset-[12.5%_16.48%_12.26%_14.58%]" data-node-id="I3087:38543;1019:6550" data-name="Group">
                                          <div className="absolute contents inset-[12.5%_16.48%_12.26%_14.58%]" data-node-id="I3087:38543;1019:6551" data-name="Group">
                                            <div className="absolute inset-[39.59%_16.48%_12.27%_14.58%]" data-node-id="I3087:38543;1019:6552" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup76} />
                                            </div>
                                            <div className="absolute inset-[12.5%_29.46%_55.35%_32.2%]" data-node-id="I3087:38543;1019:6555" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup77} />
                                            </div>
                                            <div className="absolute inset-[27.23%_32.44%_60.25%_51.36%]" data-node-id="I3087:38543;1019:6558" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup57} />
                                            </div>
                                            <div className="absolute inset-[35.11%_30.4%_60.37%_52.67%]" data-node-id="I3087:38543;1019:6560" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup78} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="border-2 border-[var(--background\/panel,#131313)] border-solid overflow-clip relative rounded-[32px] shrink-0 size-[20px]" data-node-id="3087:38544" data-name="face">
                                  <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgFace5} />
                                  <div className="absolute inset-[-3.13%_-11.51%_-62.18%_-10.94%] overflow-clip" data-node-id="I3087:38544;1019:6687" data-name="Vector">
                                    <div className="absolute contents inset-[15.05%_15.28%_10.58%_15%]" data-node-id="I3087:38544;1019:6688" data-name="Group">
                                      <div className="absolute contents inset-[15.05%_15.28%_10.58%_15%]" data-node-id="I3087:38544;1019:6689" data-name="Group">
                                        <div className="absolute contents inset-[15.05%_15.28%_10.58%_15%]" data-node-id="I3087:38544;1019:6690" data-name="Group">
                                          <div className="absolute contents inset-[15.05%_15.28%_10.58%_15%]" data-node-id="I3087:38544;1019:6691" data-name="Group">
                                            <div className="absolute inset-[39.63%_15.28%_10.58%_15%]" data-node-id="I3087:38544;1019:6692" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup79} />
                                            </div>
                                            <div className="absolute inset-[15.05%_29.79%_54.55%_31.41%]" data-node-id="I3087:38544;1019:6695" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup80} />
                                            </div>
                                            <div className="absolute inset-[28.08%_31.71%_58.48%_51.1%]" data-node-id="I3087:38544;1019:6698" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup81} />
                                            </div>
                                            <div className="absolute inset-[33.78%_31.93%_54.12%_43.53%]" data-node-id="I3087:38544;1019:6700" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup58} />
                                            </div>
                                            <div className="absolute inset-[28.07%_25.97%_63.85%_36.72%]" data-node-id="I3087:38544;1019:6702" data-name="Group">
                                              <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgGroup82} />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="3087:38545">
                                4 groups
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="content-stretch flex items-start pt-[48px] relative shrink-0 w-full" data-node-id="3087:38546" data-name="Keep">
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative self-stretch" data-node-id="3087:38547" data-name="Keep">
                        <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:38548" data-name="Keep">
                          <div className="relative shrink-0 size-[14px]" data-node-id="3087:38549" data-name="Linear / Messages, Conversation / Unread">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearMessagesConversationUnread} />
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38550">
                            Keep as it is
                          </p>
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38551">
                          The modern minimal look. 48% read it that way, the top answer on what it suggests.
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:38552" data-name="How sure we are">
                    <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start pb-[32px] relative shrink-0 w-full" data-node-id="3087:38553" data-name="Section title">
                      <div className="content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:38554" data-name="Inner">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:38555">
                          07
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:38556">
                          How sure we are
                        </p>
                      </div>
                      <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38557">
                        How the study ran and how far to trust each finding.
                      </p>
                    </div>
                    <div className="content-stretch flex gap-[32px] items-start relative shrink-0 w-full" data-node-id="3087:38558" data-name="Method">
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative self-stretch" data-node-id="3087:38559" data-name="Method">
                        <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:38560" data-name="Method">
                          <div className="relative shrink-0 size-[14px]" data-node-id="3087:38561" data-name="Linear / Essentional, UI / Cursor">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearEssentionalUiCursor} />
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38562">
                            How it ran
                          </p>
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38563">
                          Each group saw the logo on its own and answered 6 questions, 72 answers to each.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative self-stretch" data-node-id="3087:38564" data-name="Method">
                        <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:38565" data-name="Method">
                          <div className="relative shrink-0 size-[14px]" data-node-id="3087:38566" data-name="Linear / Business, Statistic / Chart Square">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearBusinessStatisticChartSquare} />
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38567">
                            How it was scored
                          </p>
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38568">
                          The score averages the yes answers to the four yes or no questions. That gives 22 of 100.
                        </p>
                      </div>
                      <div className="content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start min-w-px relative self-stretch" data-node-id="3087:38569" data-name="Limits ctn">
                        <div className="content-stretch flex gap-[6px] items-center overflow-clip relative shrink-0" data-node-id="3087:38570" data-name="Limits wrap">
                          <div className="relative shrink-0 size-[14px]" data-node-id="3087:38571" data-name="Linear / Essentional, UI / Info Circle">
                            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgLinearEssentionalUiInfoCircle} />
                          </div>
                          <p className="[word-break:break-word] font-['Geist'] font-medium leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] whitespace-nowrap" data-node-id="3087:38572">
                            Limits
                          </p>
                        </div>
                        <p className="[word-break:break-word] font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38573">
                          These are what groups would likely say, not what they did. Figures are model estimates.
                        </p>
                      </div>
                    </div>
                    <div className="content-stretch flex flex-col gap-[24px] items-start pt-[48px] relative shrink-0 w-full" data-node-id="3087:38574" data-name="Confidence">
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38575" data-name="How sure ctn">
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38576">
                          How sure we are of each finding
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38577" data-name="Finding ctn">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38578" data-name="Table">
                          <div className="pl-hov-row [word-break:break-word] border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex font-['Geist'] font-normal gap-[24px] items-start leading-[16px] pb-[12px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38579" data-name="Row">
                            <p className="flex-[1_0_0] min-w-px relative" data-node-id="3087:38580">
                              Finding
                            </p>
                            <p className="relative shrink-0 w-[250px]" data-node-id="3087:38581">
                              Based on
                            </p>
                            <p className="relative shrink-0 w-[94px]" data-node-id="3087:38582">
                              How sure
                            </p>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[12px] relative shrink-0 w-full" data-node-id="3087:38583" data-name="Row">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[18px] min-w-px relative text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38584">
                              Trust stays low
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[250px]" data-node-id="3087:38585">
                              42% not sure across 72 answers
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[94px]" data-node-id="3087:38586" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 0 }} data-node-id="3087:38587" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38587;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38587;776:5801">
                                    High
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[12px] relative shrink-0 w-full" data-node-id="3087:38588" data-name="Row">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[18px] min-w-px relative text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38589">
                              Few would click
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[250px]" data-node-id="3087:38590">
                              14% likely 11 to 17
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[94px]" data-node-id="3087:38591" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 1 }} data-node-id="3087:38592" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38592;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38592;776:5801">
                                    High
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[12px] relative shrink-0 w-full" data-node-id="3087:38593" data-name="Row">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[18px] min-w-px relative text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38594">
                              Sign-up is the weakest
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[250px]" data-node-id="3087:38595">
                              9% likely 8 to 11
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[94px]" data-node-id="3087:38596" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 2 }} data-node-id="3087:38597" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38597;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38597;776:5801">
                                    High
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[12px] relative shrink-0 w-full" data-node-id="3087:38598" data-name="Row">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[18px] min-w-px relative text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38599">
                              Men 25–34 lead
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[250px]" data-node-id="3087:38600">
                              13 points between all groups
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[94px]" data-node-id="3087:38601" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(212,242,92,0.22)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(212,242,92,0.12)]" style={{ "--i": 3 }} data-node-id="3087:38602" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38602;2913:59191" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/lime,#d4f25c)] whitespace-nowrap" data-node-id="I3087:38602;776:5803">
                                    Medium
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row content-stretch flex gap-[24px] items-center py-[12px] relative shrink-0 w-full" data-node-id="3087:38603" data-name="Row">
                            <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[18px] min-w-px relative text-[14px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38604">
                              A brand name lifts trust
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[18px] relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[250px]" data-node-id="3087:38605">
                              Suggested but not tested
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[94px]" data-node-id="3087:38606" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" style={{ "--i": 4 }} data-node-id="3087:38607" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38607;2913:59179" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="I3087:38607;776:5797">
                                    Untested
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="border-[var(--base\/foreground,rgba(255,255,255,0.07))] border-solid border-t content-stretch flex flex-col gap-[32px] items-start pb-[48px] pt-[47px] relative shrink-0 w-full" data-node-id="3087:38608" data-name="Every group">
                    <div className="[word-break:break-word] content-stretch flex flex-col gap-[4px] items-start relative shrink-0 w-full" data-node-id="3087:38609" data-name="Section title">
                      <div className="content-stretch flex font-['Geist'] font-medium gap-[12px] items-start leading-[22px] relative shrink-0 text-[16px] whitespace-nowrap" data-node-id="3087:38610" data-name="Inner">
                        <p className="relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:38611">
                          08
                        </p>
                        <p className="relative shrink-0 text-[color:var(--text\/primary,white)]" data-node-id="3087:38612">
                          Every group
                        </p>
                      </div>
                      <p className="font-['Geist'] font-normal leading-[20px] min-w-full relative shrink-0 text-[14px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] w-[min-content]" data-node-id="3087:38613">
                        All 12 groups so you can check any number in this report.
                      </p>
                    </div>
                    <div className="content-stretch flex flex-col gap-[24px] items-start relative shrink-0 w-full" data-node-id="3087:38614" data-name="Group table">
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38615" data-name="Every group ctn">
                        <p className="[word-break:break-word] font-['Geist'] font-medium leading-[22px] relative shrink-0 text-[16px] text-[color:var(--text\/primary,white)] w-full" data-node-id="3087:38616">
                          Every group on every question
                        </p>
                      </div>
                      <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38617" data-name="Group ctn">
                        <div className="content-stretch flex flex-col items-start relative shrink-0 w-full" data-node-id="3087:38618" data-name="Table">
                          <div className="pl-hov-row [word-break:break-word] content-stretch flex font-['Geist'] font-normal gap-[24px] items-start leading-[16px] pb-[12px] relative shrink-0 text-[12px] text-[color:var(--text\/muted,#9e9e9e)] w-full" data-node-id="3087:38619" data-name="Row">
                            <p className="flex-[1_0_0] min-w-px relative" data-node-id="3087:38620">
                              Group
                            </p>
                            <p className="relative shrink-0 text-right w-[68px]" data-node-id="3087:38621">
                              Trust
                            </p>
                            <p className="relative shrink-0 text-right w-[68px]" data-node-id="3087:38622">
                              Click
                            </p>
                            <p className="relative shrink-0 text-right w-[68px]" data-node-id="3087:38623">
                              Fits
                            </p>
                            <p className="relative shrink-0 text-right w-[68px]" data-node-id="3087:38624">
                              Sign up
                            </p>
                            <p className="relative shrink-0 text-right w-[56px]" data-node-id="3087:38625">
                              Score
                            </p>
                            <p className="relative shrink-0 w-[113px]" data-node-id="3087:38626">
                              Compared
                            </p>
                          </div>
                          <div className="[word-break:break-word] border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[8px] items-start leading-[16px] overflow-clip pb-[7px] pt-[20px] relative shrink-0 text-[12px] w-full whitespace-nowrap" data-node-id="3087:38627" data-name="Women by age card">
                            <p className="font-['Geist'] font-medium relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38628">
                              Women by age
                            </p>
                            <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:38629">
                              5 groups
                            </p>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38630" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38631" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="10" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38633">
                                Women 18–24
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38634">
                              35%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38635">
                              14%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38636">
                              25%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38637">
                              6%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38638">
                              20
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38639" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" style={{ "--i": 5 }} data-node-id="3087:38640" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38640;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38640;2575:16738">
                                    Below average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38641" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38642" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="13" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38644">
                                Women 25–34
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38645">
                              36%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38646">
                              14%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38647">
                              27%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38648">
                              7%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38649">
                              21
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38650" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" style={{ "--i": 6 }} data-node-id="3087:38651" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38651;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38651;2575:16738">
                                    Below average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38652" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38653" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="6" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38655">
                                Women 35–44
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38656">
                              36%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38657">
                              15%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38658">
                              25%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38659">
                              6%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38660">
                              21
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38661" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" style={{ "--i": 7 }} data-node-id="3087:38662" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38662;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38662;2575:16738">
                                    Below average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38663" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38664" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="4" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38666">
                                Women 45–54
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38667">
                              37%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38668">
                              13%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38669">
                              23%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38670">
                              4%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38671">
                              19
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38672" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" style={{ "--i": 8 }} data-node-id="3087:38673" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38673;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38673;2575:16738">
                                    Below average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row content-stretch flex gap-[24px] items-center py-[12px] relative shrink-0 w-full" data-node-id="3087:38674" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38675" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38677">
                                Women 55+
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38678">
                              30%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38679">
                              9%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38680">
                              22%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38681">
                              3%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38682">
                              16
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38683" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" style={{ "--i": 9 }} data-node-id="3087:38684" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38684;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38684;2575:16738">
                                    Below average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="[word-break:break-word] border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[8px] items-start leading-[16px] overflow-clip pb-[7px] pt-[20px] relative shrink-0 text-[12px] w-full whitespace-nowrap" data-node-id="3087:38685" data-name="Men by age card">
                            <p className="font-['Geist'] font-medium relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38686">
                              Men by age
                            </p>
                            <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:38687">
                              5 groups
                            </p>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38688" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38689" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="12" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38691">
                                Men 18–24
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38692">
                              41%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38693">
                              17%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38694">
                              39%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38695">
                              16%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38696">
                              28
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38697" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 10 }} data-node-id="3087:38698" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38698;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38698;776:5801">
                                    Above average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38699" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38700" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="9" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38702">
                                Men 25–34
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38703">
                              43%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38704">
                              18%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38705">
                              38%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38706">
                              16%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38707">
                              29
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38708" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 11 }} data-node-id="3087:38709" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38709;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38709;776:5801">
                                    Above average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38710" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38711" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="5" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38713">
                                Men 35–44
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38714">
                              38%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38715">
                              15%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38716">
                              33%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38717">
                              13%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38718">
                              25
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38719" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 0 }} data-node-id="3087:38720" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38720;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38720;776:5801">
                                    Above average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38721" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38722" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="7" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38724">
                                Men 45–54
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38725">
                              35%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38726">
                              14%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38727">
                              30%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38728">
                              8%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38729">
                              22
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38730" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,255,255,0.09)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,255,255,0.04)]" style={{ "--i": 1 }} data-node-id="3087:38731" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38731;2913:59179" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] whitespace-nowrap" data-node-id="I3087:38731;776:5797">
                                    Average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row content-stretch flex gap-[24px] items-center py-[12px] relative shrink-0 w-full" data-node-id="3087:38732" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38733" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="11" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38735">
                                Men 55+
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38736">
                              32%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38737">
                              12%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38738">
                              24%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38739">
                              5%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38740">
                              18
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38741" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(255,153,84,0.16)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(255,153,84,0.06)]" style={{ "--i": 2 }} data-node-id="3087:38742" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38742;2913:59211" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/orange,#ff9954)] whitespace-nowrap" data-node-id="I3087:38742;2575:16738">
                                    Below average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="[word-break:break-word] border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[8px] items-start leading-[16px] overflow-clip pb-[7px] pt-[20px] relative shrink-0 text-[12px] w-full whitespace-nowrap" data-node-id="3087:38743" data-name="Interest groups ctn">
                            <p className="font-['Geist'] font-medium relative shrink-0 text-[color:var(--text\/secondary,rgba(255,255,255,0.85))]" data-node-id="3087:38744">
                              Interest groups
                            </p>
                            <p className="font-['Geist'] font-normal relative shrink-0 text-[color:var(--text\/muted,#9e9e9e)]" data-node-id="3087:38745">
                              2 groups
                            </p>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38746" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38747" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="17" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38749">
                                Finance and politics
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38750">
                              35%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38751">
                              14%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38752">
                              39%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38753">
                              14%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38754">
                              26
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38755" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 3 }} data-node-id="3087:38756" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38756;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38756;776:5801">
                                    Above average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="pl-hov-row border-[var(--border\/subtle,rgba(255,255,255,0.04))] border-b border-solid content-stretch flex gap-[24px] items-center pt-[12px] pb-[11px] relative shrink-0 w-full" data-node-id="3087:38757" data-name="Row">
                            <div className="content-stretch flex gap-[8px] h-[24px] items-center overflow-clip relative shrink-0 flex-[168_1_0] min-w-0" data-node-id="3087:38758" data-name="group-cell">
                              <PersonFace className="overflow-clip relative rounded-[32px] shrink-0 size-[24px]" person="14" />
                              <p className="[word-break:break-word] flex-[1_0_0] font-['Geist'] font-normal leading-[16px] min-w-px relative text-[12px] text-[color:var(--text\/primary,white)]" data-node-id="3087:38760">
                                News and investing
                              </p>
                            </div>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38761">
                              40%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38762">
                              15%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38763">
                              39%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[68px]" data-node-id="3087:38764">
                              13%
                            </p>
                            <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--text\/secondary,rgba(255,255,255,0.85))] text-right w-[56px]" data-node-id="3087:38765">
                              27
                            </p>
                            <div className="content-stretch flex items-start relative shrink-0 w-[113px]" data-node-id="3087:38766" data-name="Status">
                              <div className="pl-rv-pop bg-gradient-to-b border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_1px_1px_rgba(0,0,0,0.3)] flex from-[rgba(0,212,146,0.2)] gap-[2px] h-[20px] items-center pl-[6px] pr-[8px] relative rounded-[36px] shrink-0 to-[rgba(0,212,146,0.1)]" style={{ "--i": 4 }} data-node-id="3087:38767" data-name="Settings/Pill">
                                <div className="content-stretch flex items-center pl-[2px] relative shrink-0" data-node-id="I3087:38767;2913:59187" data-name="Label wrap">
                                  <p className="[word-break:break-word] font-['Geist'] font-normal leading-[16px] relative shrink-0 text-[12px] text-[color:var(--accent\/green,#00d492)] whitespace-nowrap" data-node-id="I3087:38767;776:5801">
                                    Above average
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
  );
}
