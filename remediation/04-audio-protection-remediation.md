# Audio protection remediation

The unverified WaveShaper fallback was removed. Initialization now requires AudioWorklet protection; initialization failure and `processorerror` fail closed and keep the master gate at zero. The processor maps non-finite input to zero and clamps finite samples to 0.89. This is a digital sample ceiling only: it is not true-peak protection, acoustic SPL control or a guarantee about implant stimulation.
