/PROG CHECK_PART
/ATTR
COMMENT = "Fictional check";
/MN
   1: ! Read-only demonstration ;
   2: IF DI[1:READY]=OFF,JMP LBL[10] ;
   3: R[2:RESULT]=1 ;
   4: LBL[10] ;
/POS
/END
