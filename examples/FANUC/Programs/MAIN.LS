/PROG MAIN
/ATTR
COMMENT = "Fictional demo";
/MN
   1: ! Fictional source; never load to a robot ;
   2: CALL CHECK_PART ;
   3: R[1:COUNT]=R[1:COUNT]+1 ;
   4: WAIT DI[1:READY]=ON ;
   5: PAUSE ;
   6:J P[1:DEMO_POINT] 10% FINE ;
/POS
P[1:DEMO_POINT]{
   GP1:
   UF : 0, UT : 1, CONFIG : 'N U T, 0, 0, 0',
   X = 100.000 mm, Y = 200.000 mm, Z = 300.000 mm,
   W = 0.000 deg, P = 90.000 deg, R = 0.000 deg
};
P[2:JOINT_SAMPLE]{
   GP1:
   UF : 0, UT : 1,
   J1 = 0.000 deg, J2 = -10.000 deg, J3 = 20.000 deg,
   J4 = 0.000 deg, J5 = 0.000 deg, J6 = 0.000 deg, E1 = 50.000 mm
};
/END
